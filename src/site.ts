// 站点信息都在这里改
export const SITE = {
  name: "技术笔记",
  intro: "写代码、搭服务，也做心理学和脑电数据分析的工具。",
  url: "https://exekiel179.github.io", // 换域名时改这里；RSS 和站点地图也用它
  github: "https://github.com/Exekiel179",
};

// 中文标签对应的网址；不写就直接用标签本身
export const TAG_SLUGS: Record<string, string> = { 部署: "deploy", 前端: "frontend", 智能体: "agents", 记忆: "memory", 科研: "research" };

export const PROJECTS = [
  { name: "SPSS-MCP", lang: "Python", url: "https://github.com/Exekiel179/SPSS-MCP", text: "让 AI 助手直接操作 IBM SPSS Statistics。用日常语言描述分析，它会写成 SPSS 语法，交给本机的 SPSS 运行，再返回结果。" },
  { name: "MNE-MCP", lang: "Python", url: "https://github.com/Exekiel179/MNE-MCP", text: "用对话分析 EEG、MEG、sEEG、ECoG 和 fNIRS 数据，底层是 MNE-Python。" },
  { name: "pingouin-psych-stats", lang: "Python", url: "https://github.com/Exekiel179/pingouin-psych-stats", text: "给 AI 编程助手用的心理统计技能，包含前提检验、可复现的 Python 代码和 APA 格式报告。" },
  { name: "脱水 Dehydrated Reader", lang: "TypeScript", url: "https://github.com/Exekiel179/dehydrated-reader", text: "把长文、论文 PDF、课程视频和 RSS 整理成可以搜索、回看的知识卡片。" },
  { name: "DayPlan", lang: "TypeScript", url: "https://github.com/Exekiel179/dayplan", text: "按重要性和紧急度在坐标轴上安排任务，并由 AI 生成执行计划。" },
];
