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

## サイトに必要な 4 つ

```
site.config.mjs      名前・URL・言語・ページ一覧・色
i18n/ja-JP.mjs       1 言語分の文言
docs/ja-JP/Page.md   ページそのもの
public/              アイコンなど、そのまま配るファイル
```

## 設定

```js
import {defineSite} from "@t2penbix99wcoxkv3a4g/pressroom";

export default defineSite({
    name: "MyApp",
    url: "https://user.github.io/MyApp/",
    languages: ["en-US", "ja-JP"],
    defaultLanguage: "en-US",
    docs: [
        {slug: "Overview", group: "start"},
        {slug: "Guide", group: "guide"},
    ],
});
```

`url` がベースパスも決めます。`https://user.github.io/MyApp/` なら `/MyApp/` で公開されます。

## スクリプト

```json
{
  "scripts": {
    "dev": "pressroom dev",
    "build": "pressroom build",
    "preview": "pressroom preview"
  }
}
```

`pressroom build` は `dist/` を書き出します。`pressroom preview` はそのフォルダーを静的ホストと
同じきれいなアドレスで配ります。

::: warning リンクは検査されます
`./Page.md` と書いたリンクはビルド時に解決されます。`Page` がページ一覧になければ、壊れたリンクを
公開する代わりにビルドが失敗します。
:::
