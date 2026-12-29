# Exekiel 的博客

个人技术博客，用 Astro 生成静态页面，推送到 `main` 后自动发布到 <https://exekiel179.github.io>。

- 写文章：在 `src/content/posts/` 新建 `.md` 文件，加 `draft: true` 就不会发布
- 改站名、首页那句话、系列介绍、项目列表：`src/site.ts`
- 写课程：在 `src/courses/` 照着 `stroop.ts` 写一份，再加进 `index.ts`；`npm test` 会检查每一关的参考答案能不能通过
- 本地预览：`npm install`，然后 `npm run dev`
