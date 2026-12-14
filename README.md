# Tian 的博客

线上地址为 [tian0820.github.io](https://tian0820.github.io/)。仓库根目录存放公开的静态网页，写作和生成工具在 [_blog](_blog/)。

## 本地预览

在本目录使用 Node.js 20 或更高版本。首次安装运行 `npm ci`。已有依赖时可以直接运行以下命令。

```sh
npm run build
npm run check
npm run preview
```

打开 [本机预览](http://127.0.0.1:4187/)。修改 Markdown 或模板后，另开终端运行 `npm run build` 并刷新网页。预览仅监听本机，按 Ctrl+C 停止。打开网页后按 `/` 可搜索文章。

## 写文章

1. 执行 `npm run new -- "文章标题" "post-name"`。命令按上海日期在 `_blog/drafts/` 创建本地草稿。该目录已加入 Git 忽略规则。
2. 在草稿中填写文章信息和 Markdown 正文。标题和分类必填，多个标签用逗号分隔。摘要用于 RSS 和分享，留空时取正文开头。
3. 准备公开时把文件移入 [_blog/posts](_blog/posts/)，执行 `npm run build` 和 `npm run check`。首页、文章页、分类、标签、归档、搜索、RSS 和站点地图会一起更新。
4. 在本机预览并用 `git status` 核对变更。发布时将源文件和生成结果一同提交，合入 GitHub Pages 使用的发布分支。构建和预览都不会自动推送。

```markdown
---
title: 文章标题
category: 随笔
tags: Daily
summary:
---

正文从这里开始。
```

修改已有文章时直接编辑对应的 `.md`。文件名格式为 `YYYY-MM-DD-短名.md`，日期和短名决定永久链接与评论标识。修改标题可以保留文件名。构建器遇到不再生成但仍存在的旧页面会停止并提示检查，避免遗漏仍可从原网址直接打开的内容。

## 相册与关于页

- 原图放在 `images/`，缩略图放在 `images/thumb/`，两者使用完全相同的文件名和扩展名。相册顺序和说明在 [_blog/photos.json](_blog/photos.json)。点击缩略图可以打开原图。文章目录中的旧图片请保留原路径。
- 关于页在 [_blog/about.md](_blog/about.md)。页面模板在 [_blog/views.mjs](_blog/views.mjs)，样式在 [css/blog.css](css/blog.css)，搜索和阅读交互在 [js/blog.js](js/blog.js)。
- 旧文章源文件由提交 `95f0785` 的 Hexo HTML 反向转换，可能与作者最初的 Markdown 排版不同。旧的 `drafts/*.html` 与《数据压缩算法》保留原网址，设为 `noindex`，不进入站内搜索和订阅。它们依然可公开访问。请将新草稿保存在 `_blog/drafts/`。
