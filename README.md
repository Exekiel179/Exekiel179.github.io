# 技术笔记

个人技术博客，用 Astro 生成静态页面，推送到 `main` 后自动发布到 <https://exekiel179.github.io>。

- 写文章：在 `src/content/posts/` 新建 `.md` 文件，加 `draft: true` 就不会发布
- 改站名、简介、项目列表：`src/site.ts`
- 本地预览：`npm install`，然后 `npm run dev`
