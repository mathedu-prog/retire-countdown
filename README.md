# 退休倒數計時器（完整 PWA 版）

可免費託管在 GitHub Pages，安裝到手機後是獨立的 App 視窗，並可離線使用。
不需要登入任何帳號，資料只存在使用者自己的裝置上，不會上傳到任何伺服器。

## 檔案
```
index.html              App 本體（畫面、特效、雞湯感言、全部程式）
install.html            給親朋好友的安裝教學頁（含 QR Code，可列印、可離線開啟）
manifest.webmanifest    PWA 設定（名稱、獨立視窗、圖示、主題色）
sw.js                   Service Worker（離線快取）
install-card.png        可直接傳 LINE 的安裝教學圖卡（QR Code + 步驟）
icons/                  App 圖示（192／512／maskable／iOS／favicon）與 QR Code（PNG／SVG）
.nojekyll               讓 GitHub Pages 原樣發佈（隱藏檔，請一併上傳）
```

> QR Code 指向 `https://mathedu-prog.github.io/retire-countdown/`。
> 如果 repository 名稱或帳號不同，QR Code 必須重新產生，否則掃到會是 404。

## 部署到 GitHub Pages（約 5 分鐘，免費）
1. 登入 [github.com](https://github.com) → 右上角「＋」→「New repository」。
   Repository name 取一個英文名稱（例如 `retire-countdown`），選 **Public**，按「Create repository」。
2. 在新 repository 頁面按「uploading an existing file」，**把這個資料夾裡的所有檔案與 `icons` 資料夾一起拖進去**，
   按「Commit changes」。（`index.html`、`manifest.webmanifest`、`sw.js` 必須在最外層，不能放進子資料夾。）
3. 到「Settings」→「Pages」→ Source 選「Deploy from a branch」→ Branch 選 `main`、資料夾選 `/ (root)` →「Save」。
4. 等 1～2 分鐘，頁面上方會出現網址：`https://你的帳號.github.io/retire-countdown/`
   用手機開啟這個網址即可（網址結尾要有 `/`）。

## 安裝到手機
- **iPhone**：必須用 **Safari** 開啟 → 點下方「分享」圖示 → 「加入主畫面」。
- **Android（Chrome）**：開啟後點畫面上的「加入手機主畫面」，或瀏覽器選單「安裝應用程式」。
- **電腦（Chrome／Edge）**：網址列右側會出現安裝圖示。

安裝後從主畫面圖示開啟，就是沒有網址列的獨立 App 視窗。

## 換手機／分享給親朋好友
資料存在各自的裝置上。要把設定帶到另一支手機，或給朋友使用：
1. 在 App 右上角按「分享」圖示，複製連結。
2. 在另一支手機開啟這個連結，會自動帶入同樣的退休日期與稱呼（已慶祝過的特別日子不會重播）。
3. 如果那支手機已有不同設定，會先詢問是否要改用連結中的設定。
朋友只需要你的網址就能用，不用登入任何帳號，各自的倒數互不影響。

## 之後想修改
- 直接在 GitHub 上點檔案 →「編輯」即可修改文字、顏色、特別日子與雞湯感言（在 `index.html` 最上方的 `SPECIALS` 與 `QUOTES`）。
- 改完後，建議把 `sw.js` 最上方的 `CACHE_VERSION` 加 1，舊快取會自動清掉。
- 更新採「先顯示舊版、背景下載新版」：改完後使用者要開啟兩次才會看到新版，這是離線快取的正常行為。

## 已知限制（請先知道）
- **提醒只在開啟 App 時出現**：特別日子的慶祝動畫與通知，是在你打開 App 的當下觸發。
  網頁技術沒有免伺服器、可靠的「到日子自動推播」，所以沒有做背景推播。
- **資料只在本機**：清除瀏覽器資料、解除安裝 App 會讓設定消失。建議先用「分享」複製一份連結留存當備份。
  iPhone 的 Safari 若超過約 7 天沒開啟，網站資料可能被清掉；加到主畫面後的 App 不受此限。
- **字型**來自 Google Fonts，第一次連網開啟後會被快取；若從未連網開啟過，離線時會改用系統字型，功能不受影響。
