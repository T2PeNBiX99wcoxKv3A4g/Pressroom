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

## 站点需要的四个东西

```
site.config.mjs      名称、网址、语言、页面清单、颜色
i18n/zh-Hans.mjs     一种语言的文案
docs/zh-Hans/Page.md 页面本身
public/              图标等原样发布的文件
```

## 配置

```js
import {defineSite} from "@t2penbix99wcoxkv3a4g/pressroom";

export default defineSite({
    name: "MyApp",
    url: "https://user.github.io/MyApp/",
    languages: ["en-US", "zh-Hans"],
    defaultLanguage: "en-US",
    docs: [
        {slug: "Overview", group: "start"},
        {slug: "Guide", group: "guide"},
    ],
});
```

`url` 同时决定基础路径：`https://user.github.io/MyApp/` 会发布在 `/MyApp/`。

## 脚本

```json
{
  "scripts": {
    "dev": "pressroom dev",
    "build": "pressroom build",
    "preview": "pressroom preview"
  }
}
```

`pressroom build` 写出 `dist/`。`pressroom preview` 用与静态主机相同的干净地址提供这个目录。

::: warning 链接会被检查
写成 `./Page.md` 的链接在构建时解析。如果 `Page` 不在页面清单中，构建会失败，而不是发布一个死链。
:::
