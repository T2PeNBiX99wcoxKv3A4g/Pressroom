---
description: Pressroom を入れ、最初のページを書き、サイトをビルドします。
---

# はじめに

## インストール

```bash
npm install @t2penbix99wcoxkv3a4g/pressroom
```

React と React DOM は peer 依存なので、サイト側で入れます。

```bash
npm install react react-dom
```

## サイトの形

```
docs/
  .pressroom/
    config.mjs      名前・URL・色・サイドバー
    labels.mjs      各言語の文言
    theme/          任意のコンポーネントと、その横の .css
  ja-JP/Page.md     1 言語分のページ
  public/           アイコンなど、そのまま配るファイル
```

文章以外で編集するものはすべて `.pressroom/` にあります。

## 設定はスクリプト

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

`defineSite` はビルドが見つけたものを渡すので、サイドバーは繰り返さずに計算できます。渡されるのは
`pages`（各言語の Markdown ファイル）、`title`（ページの H1）、`languages`、`root` です。

## 言語

```js
// docs/.pressroom/labels.mjs
export const labels = {
    "en-US": {language: "English", /* … */},
    "ja-JP": {language: "日本語", nav: {home: "ホーム", docs: "ドキュメント"}, /* … */},
};
```

キーが言語で、並び順がそのまま選択肢の順になります。先頭が既定言語で、未翻訳ページの代替でもあります。

## スクリプト

```json
{
  "scripts": {
    "dev": "pressroom dev docs",
    "build": "pressroom build docs",
    "preview": "pressroom preview docs"
  }
}
```

`pressroom build` は `docs/.pressroom/dist/` を書き出します。

::: warning リンクは検査されます
`./Page.md` と書いたリンクはビルド時に解決されます。`Page` がサイドバーになければ、壊れたリンクを
公開する代わりにビルドが失敗します。
:::
