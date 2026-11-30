---
description: 安裝 Pressroom、寫下第一個頁面並建置網站。
---

# 開始使用

## 安裝

```bash
npm install @t2penbix99wcoxkv3a4g/pressroom
```

React 與 React DOM 是 peer 依賴，由網站自己安裝。

```bash
npm install react react-dom
```

## 網站需要的四個東西

```
site.config.mjs      名稱、網址、語言、頁面清單、顏色
i18n/zh-Hant.mjs     一種語言的文案
docs/zh-Hant/Page.md 頁面本身
public/              圖示等原樣發布的檔案
```

## 設定

```js
import {defineSite} from "@t2penbix99wcoxkv3a4g/pressroom";

export default defineSite({
    name: "MyApp",
    url: "https://user.github.io/MyApp/",
    languages: ["en-US", "zh-Hant"],
    defaultLanguage: "en-US",
    docs: [
        {slug: "Overview", group: "start"},
        {slug: "Guide", group: "guide"},
    ],
});
```

`url` 同時決定基礎路徑：`https://user.github.io/MyApp/` 會發布在 `/MyApp/`。

## 指令

```json
{
  "scripts": {
    "dev": "pressroom dev",
    "build": "pressroom build",
    "preview": "pressroom preview"
  }
}
```

`pressroom build` 寫出 `dist/`。`pressroom preview` 用與靜態主機相同的乾淨位址提供這個目錄。

::: warning 連結會被檢查
寫成 `./Page.md` 的連結在建置時解析。如果 `Page` 不在頁面清單中，建置會失敗，而不是發布一個死鏈。
:::
