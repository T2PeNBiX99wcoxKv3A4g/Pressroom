---
description: 安装 Pressroom、写下第一个页面并构建站点。
---

# 开始使用

## 安装

```bash
npm install @t2penbix99wcoxkv3a4g/pressroom
```

React 与 React DOM 是 peer 依赖，由站点自己安装。

```bash
npm install react react-dom
```

## 站点的样子

```
docs/
  .pressroom/
    config.mjs      名称、网址、颜色、侧边栏
    labels.mjs      每种语言的文案
    theme/          可选组件，以及旁边的 .css
  zh-Hans/Page.md   一种语言的页面
  public/           图标等原样发布的文件
```

除了文章以外，需要编辑的东西都在 `.pressroom/` 里。

## 配置就是脚本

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

`defineSite` 会把构建找到的东西交给你，所以侧边栏可以算出来而不必重复：`pages`（各语言的
Markdown 文件）、`title`（页面的 H1）、`languages`、`root`。

## 语言

```js
// docs/.pressroom/labels.mjs
export const labels = {
    "en-US": {language: "English", /* … */},
    "zh-Hans": {language: "简体中文", nav: {home: "首页", docs: "文档"}, /* … */},
};
```

键就是语言，顺序就是选择器里的顺序；第一个是默认语言，也是未翻译页面的替代。

## 脚本

```json
{
  "scripts": {
    "dev": "pressroom dev docs",
    "build": "pressroom build docs",
    "preview": "pressroom preview docs"
  }
}
```

`pressroom build` 写出 `docs/.pressroom/dist/`。

::: warning 链接会被检查
写成 `./Page.md` 的链接在构建时解析。如果 `Page` 不在侧边栏中，构建会失败，而不是发布一个死链。
:::
