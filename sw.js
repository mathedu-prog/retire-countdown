/**
 * 退休倒數 — Service Worker（離線快取）
 *
 * 策略：
 *  - 安裝時預先快取 App 外殼（網頁、manifest、圖示），之後完全離線也能開啟。
 *  - 執行時採「先給快取、背景更新」（stale-while-revalidate）：開啟速度快，
 *    且每次連上網路都會在背景取得最新版，下次開啟即生效。
 *  - Google Fonts 字型也一併快取，離線時字型不會消失。
 *  - 使用者的退休日期存在 localStorage，與此檔無關，更新 Service Worker 不會影響資料。
 *
 * 更新流程：
 *  1. 每次更新網站內容，都要把下面的 VERSION 加 1（舊快取會在新版啟用時自動清除）。
 *  2. 新版 Service Worker 安裝完成後會「等待」，不會直接接管；
 *     App 內會跳出「有新版本可以使用」，使用者按「立即更新」後才切換並重新載入，
 *     這樣不會在使用者操作到一半時突然換版。
 */
'use strict';

var VERSION = 12;   // ← 每次更新都要加 1
var CACHE = 'retire-countdown-v' + VERSION;
var SCOPE = self.registration.scope;

// 預先快取的檔案（路徑相對於 sw.js，所以放在 GitHub Pages 的子路徑也能運作）
var CORE = [
  './',
  './index.html',
  './install.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png',
  './qr-install.png',
  './icons/icon-maskable-512.png',
  './icons/favicon-32.png'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE)
      // cache: 'reload' 讓預先快取一定抓到最新檔案，不會存進瀏覽器的舊 HTTP 快取
      .then(function (cache) { return cache.addAll(CORE.map(function (u) { return new Request(u, { cache: 'reload' }); })); })
    // 注意：這裡不 skipWaiting，等使用者在 App 內按「立即更新」（見下方 message 事件）
  );
});

// App 內按下「立即更新」時，頁面會傳來 SKIP_WAITING，這時新版才接手
self.addEventListener('message', function (event) {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (keys) {
        // 只清自己的舊快取：同網域還有其他工具，不能動到它們的離線資料
        return Promise.all(keys.filter(function (k) { return k.indexOf('retire-countdown-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

// 先回傳快取、同時在背景向網路更新；沒有快取時才等網路
//   key         ：快取用的鍵（導覽請求會去掉 ?參數，避免每個分享連結都多存一份）
//   ignoreSearch：比對快取時是否忽略網址上的 ?參數
//   fallbackKey ：網路與快取都沒有時的備用頁（離線開啟未快取的頁面時，退回主程式）
function staleWhileRevalidate(event, request, key, ignoreSearch, fallbackKey) {
  return caches.open(CACHE).then(function (cache) {
    return cache.match(key, { ignoreSearch: ignoreSearch }).then(function (cached) {
      var network = fetch(request).then(function (res) {
        if (res && (res.ok || res.type === 'opaque')) { cache.put(key, res.clone()); }
        return res;
      }).catch(function () { return null; });

      if (cached) {
        event.waitUntil(network);
        return cached;
      }
      return network.then(function (res) {
        if (res) return res;
        if (fallbackKey) return cache.match(fallbackKey);
        return Response.error();
      });
    });
  });
}

self.addEventListener('fetch', function (event) {
  var request = event.request;
  if (request.method !== 'GET') return;

  var url = new URL(request.url);
  var sameOrigin = url.origin === self.location.origin;
  var isFont = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (!sameOrigin && !isFont) return;   // 其他網域的請求不處理

  if (request.mode === 'navigate') {
    // 開啟頁面：主程式（根目錄或 index.html，含 ?r=... 分享連結）共用 index.html 這一份快取；
    // 其他頁面（例如 install.html）各用自己的網址當快取鍵，不會互相蓋掉。
    var scopePath = new URL(SCOPE).pathname;
    var isAppRoot = (url.pathname === scopePath || url.pathname === scopePath + 'index.html');
    var appKey = new URL('./index.html', SCOPE).href;
    var key = isAppRoot ? appKey : (url.origin + url.pathname);
    event.respondWith(staleWhileRevalidate(event, request, key, true, appKey));
    return;
  }
  event.respondWith(staleWhileRevalidate(event, request, request, false, null));
});

// 點擊通知時，回到（或開啟）App
self.addEventListener('notificationclick', function (event) {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
      for (var i = 0; i < list.length; i++) {
        if ('focus' in list[i]) return list[i].focus();
      }
      return self.clients.openWindow('./');
    })
  );
});
