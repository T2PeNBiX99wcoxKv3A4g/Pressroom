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

## 網站的樣子

```
docs/
  .pressroom/
    config.mjs      名稱、網址、顏色、側邊欄
    labels.mjs      每種語言的文案
    theme/          可選元件，以及旁邊的 .css
  zh-Hant/Page.md   一種語言的頁面
  public/           圖示等原樣發布的檔案
```

除了文章以外，需要編輯的東西都在 `.pressroom/` 裡。

## 設定就是腳本

```js
// docs/.pressroom/config.mjs
import {defineSite} from "@t2penbix99wcoxkv3a4g/pressroom";

export default defineSite(({pages}) => ({
    name: "MyApp",
    url: "https://user.github.io/MyApp/",
    groups: [
        {id: "start", docs: ["Overview", "Installation"]},
        {id: "guide", docs: pages["en-US"].filter((slug) => !["Overview", "Installation"].includes(slug))},
    ],
}));
```

`defineSite` 會把建置找到的東西交給你，所以側邊欄可以算出來而不必重複：`pages`（各語言的
Markdown 檔）、`title`（頁面的 H1）、`languages`、`root`。

## 語言

```js
// docs/.pressroom/labels.mjs
export const labels = {
    "en-US": {language: "English", /* … */},
    "zh-Hant": {language: "繁體中文", nav: {home: "首頁", docs: "文件"}, /* … */},
};
```

鍵就是語言，順序就是選擇器裡的順序；第一個是預設語言，也是未翻譯頁面的替代。

## 指令

```json
{
  "scripts": {
    "dev": "pressroom dev docs",
    "build": "pressroom build docs",
    "preview": "pressroom preview docs"
  }
}
```

`pressroom build` 寫出 `docs/.pressroom/dist/`。

::: warning 連結會被檢查
寫成 `./Page.md` 的連結在建置時解析。如果 `Page` 不在側邊欄中，建置會失敗，而不是發布一個死鏈。
:::
