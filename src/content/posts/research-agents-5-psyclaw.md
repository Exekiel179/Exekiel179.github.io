---
title: 科研智能体教程 5：PsyClaw 上手
date: 2026-09-11
updated: 2026-12-28
tags: [智能体, 科研, PsyClaw]
summary: 安装、配置模型服务、常用斜杠命令、三层核查，以及 chat、analysis、academic 三种模式。
series: 科研智能体教程
---

PsyClaw 是面向社会科学的研究智能体工作台：研究者担任课题负责人（PI），系统充当研究助理（RA）。它组织可审计的方案、脚本、结果与人工审核记录，但不替代统计软件，亦不将未经核验的数值陈述为事实。

<strong>如何稳定安装与配置 PsyClaw，并按科研节奏加以使用？</strong>

- <strong>如何安装与更新？</strong>Node 版本、npm 安装、国内镜像与 `psyclaw update` 各自解决哪一层问题。
- <strong>凭据放在哪里？</strong>模型服务用 `/provider` 配置；密钥只留在 `~/.psyclaw/agent`，绝不进项目。
- <strong>命令、Panel、模式如何配合？</strong>斜杠命令推进任务；三层核查约束；`Shift+Tab` 在 chat / analysis / academic 间切换。

> <strong>版本说明：</strong>本章按 0.30.2 写成，命令里锁定的也是这个版本。截至 2026-12-28，npm 上的最新版是 0.35.4，许可证标为 CC BY-NC 4.0；用新版时以 `/help` 和随包说明为准。

PsyClaw **0.30.2**（使用白皮书对应 **0.30.1**）将建仓、方案确认、可复现执行、AI 核查与人审纳入同一套本地项目结构。自有代码为 MIT；随包捆绑的 Academic Research Skills（ARS）遵循 CC BY-NC 4.0，仅限非商业用途。统计数值由成熟外部库或受信任 MCP 计算；PsyClaw 负责组织过程、保存脚本与环境信息，并在关键节点由研究者作出最终判断。

> <strong>协作模型：</strong>宜将其视为能力较强、但须明确指令与例行检查的研究助理。子分析节点可回复「可以」；整体执行须完整输入「我已审阅并批准本方案」。大段 `/crosscheck` / `/verify` 默认须先征得同意再启动。

<figure class="pic">
<a href="/images/workshop/diagram-ch05-flow.svg"><img src="/images/workshop/diagram-ch05-flow.svg" alt="PsyClaw 主路径：建仓、方案、执行、核查、交接" width="980" height="340" loading="lazy"></a>
<figcaption>图 5-0 PsyClaw 主路径总览：建仓 → 方案批准 → 可复现执行 → 三层核查 → 交接写作。</figcaption>
</figure>

## 5.1 安装与更新

运行要求：Node.js `>=22.19.0`。先确认版本，再安装入口程序：

```bash
node --version
# 应显示 22.19.0 或更高
```

官方 npm 源安装（建议锁定版本）：

```bash
npm install -g psyclaw@0.30.2
psyclaw --help
psyclaw
```

若本机 registry 配置异常，可显式指定官方源；中国大陆网络较慢时改用 npmmirror：

```bash
# 显式官方源
npm install -g psyclaw@0.30.2 --registry=https://registry.npmjs.org/

# 国内镜像
npm install -g psyclaw@0.30.2 --registry=https://registry.npmmirror.com
```

> <strong>国内路由提示：</strong>检测到 npmmirror、`PSYCLAW_CN=1` 或 `PSYCLAW_GITHUB_MIRROR` 时，`psyclaw update` / `check-updates` 会使用 `PSYCLAW_REGISTRY` 或 npmmirror，而不硬编码官方 npm。可将 `registry=https://registry.npmmirror.com` 写入 `~/.npmrc`，避免下次启动检测不到国内源。

日常升级：

```bash
psyclaw check-updates    # 查看 PsyClaw 与内置运行时更新计划
psyclaw update           # 更新整包及该版本锁定的内置运行时
psyclaw update --check   # 只看计划，不执行
```

在源码仓库中运行 `psyclaw update` 会停止并提示用 Git 同步，以免覆盖本地修改。确认入口可用后，再进入下一节配置模型服务。

## 5.2 配置 provider

首次启动若尚无模型配置，系统会引导完成认证。会话内也可用：

```text
/provider
/provider <id>
```

模型与凭据保存在用户侧目录 `~/.psyclaw/agent`。API Key 只留在本地认证配置中，不要写进命令参数、项目文件、README、聊天导出或 Git 仓库。

> <strong>安全边界：</strong>项目目录中出现的是研究材料与审计痕迹，而非密钥仓库。将凭据写入项目，即意味着把访问权交给所有能读取该仓库的人——包括日后误提交至远程的情形。

建仓示例（每项研究使用独立目录）：

```bash
mkdir social-support-study
cd social-support-study
psyclaw init "社会支持与研究生心理健康的关系" --paradigm survey-observational
psyclaw
```

也可先进入对话再初始化：`/init 社会支持与研究生心理健康的关系`。初始化后，材料按生命周期落位：

| 路径 | 用途 |
| --- | --- |
| `psyclaw.md` | 项目说明书：背景、码本要点、规范 |
| `data/raw/` | 原始数据只读保护区（兼容布局亦可能在 `.psyclaw/data/raw/`） |
| `data/clean/` | 经确认的派生 / 清洗数据 |
| `analysis/scripts/` | 可复现分析脚本 |
| `analysis/results/` | 数值结果、表、机器可读摘要 |
| `analysis/HANDOFF.md` | analysis → academic 交接真源之一 |
| `literature/pdfs/` | 合法取得并核验的全文 PDF |
| `paper/` | 论文 Markdown 与导出产物 |
| `notes/` | 笔记与人工决策说明 |
| `.psyclaw/` | 状态、证据账本、核对清单、运行与审计 |

## 5.3 斜杠命令

斜杠命令采用 Codex 风格：单独命令，或命令 + 尾随自由文本。下表保留最常用的一组；细节以当前版本 `/help` 与白皮书为准。

| 命令 | 作用 | 用法提示 |
| --- | --- | --- |
| `/init` | 搭建研究工作区与 `psyclaw.md` | 目录已具规范结构时，跨会话不必重复 init |
| `/plan` | 查看或创建分析方案 | 子节点回「可以」；整体启动执行用仪式批准句 |
| `/handoff` | 人审通过后写入 `analysis/HANDOFF.md` | 未完成人审时会提示先到 Panel 核实 |
| `/crosscheck` | 过程性 AI 核对 | 表文一致、引文存在、格式与可复现痕迹；须先征得同意 |
| `/verify` | 实质性 AI 验证 | 结果是否成立、方法与解释边界；须先征得同意 |
| `/review` | 模拟同行评审 | 通常在已有稿件后使用；不等于期刊接收 |
| `/grill` | 对研究问题与论证加压 | 暴露薄弱假设、混淆与过度声称 |
| `/brainstorm` | 构思阶段的发散入口 | 动数据前打磨问题；再收束到 `/plan` |
| `/loop` | 有界推进当前阶段 | `/loop stop` 请求停止 |
| `/skill` | 查看、启用、停用或安装技能 | 亦可用 `/skill:<name>` 显式调用 |
| `/mcp` | 发现与配置外部工具服务 | 统计经 MCP 时仍应留下可复现脚本 |
| `/plugin` | 浏览推荐并管理 Plugin | 启用前完成来源与依赖预检 |
| `/ars` | 学术模式与 ARS 流程控制 | `/ars doctor`、`/ars stop`；定稿仍走两道核查 + 人审 |
| `/export` | 导出会话等 | 由内置运行时提供；论文导出应在人审之后提出 |
| `/help` | 打开使用速览 | Panel 可用时打开速览页；否则回退为终端说明 |

仪式批准 **两句确认用语，职责不同**

- <strong>「可以」</strong>：只确认当前子分析节点；不等于授权整套方案启动执行。
- <strong>「我已审阅并批准本方案」</strong>：整体启动执行的仪式句；须完整输入。批准后才生成并运行 `analysis/scripts/` 下的脚本。
- <strong>/crosscheck</strong>：过程层：一致性、存在性、格式与可复现痕迹 → 标记 `ai-checked`。
- <strong>/verify</strong>：实质层：结果成立性、方法匹配与解释边界。之后仍须人审。

> <strong>练习：安装 PsyClaw，建仓并切到 analysis 作初步探查</strong>（约 15 分钟）
>
> **做什么** ① 确认 `node --version` ≥ 22.19.0<br>② `npm install -g psyclaw@0.30.2`（国内可加 npmmirror）<br>③ 新建目录，执行 `psyclaw init "睡眠质量与大学生学业倦怠的关系" --paradigm survey-observational`<br>④ 启动 `psyclaw`，用 `/provider` 确认模型可用<br>⑤ `Shift+Tab` 切到 analysis；练习数据放入 `data/raw/` 后，要求只作初步探查、不编造结果
>
> **验证做对了** ① `psyclaw --help` 有输出<br>② 目录出现 `psyclaw.md`、`data/`、`analysis/`、`paper/`、`.psyclaw/`<br>③ 凭据不在项目内，而在用户侧配置<br>④ 回复包含数据概况与待澄清问题，且**没有**虚构的 p 值或效应量
>
> **卡住看哪里** command not found → 重开终端；检查 npm 全局 PATH<br>安装超时 → 5.1 国内镜像<br>模型无法调用 → 5.2 `/provider`；检查密钥是否误写入项目<br>急于获取数值 → 先停止：初步探查阶段禁止编造统计结果

## 5.4 Panel 与三层核查

`/panel` 打开本机科研工作台：项目文件只读浏览、能力状态、核对清单、人审「核实」、配置与成本等视图。`/panel help` 可查看面板说明；`/help` 打开使用速览。

交接与定稿前，默认走**三层检查**——两道 AI 核查协助发现问题，人审是研究者对关键主张负责的一步：

<figure class="pic">
<a href="/images/workshop/diagram-ch05-verify.svg"><img src="/images/workshop/diagram-ch05-verify.svg" alt="三层核查：crosscheck、verify、Panel 人审" width="980" height="380" loading="lazy"></a>
<figcaption>图 5-1 三层核查：AI 过程 → AI 实质 → 人审核实；交接与定稿认人审通过。</figcaption>
</figure>

| 层 | 谁做 | 你获得什么 | 能否单独完成交接/定稿 |
| --- | --- | --- | --- |
| **AI 过程** `/crosscheck` | AI | 数据/表一致、引文存在、格式与可复现痕迹；相关项 `ai-checked` | 不能，还需实质与人审 |
| **AI 实质** `/verify` | AI | 结果成立性、方法与引文合理性、解释边界问题清单 | 不能，还需人审 |
| **人审核实** Panel「核实」或唤醒选项 | 你 | 人审通过记录 | 在门禁要求范围内：是 |

<strong>① 方案阶段。</strong>子节点「可以」；整体启动执行须完整输入「我已审阅并批准本方案」。

<strong>② 执行后。</strong>征得同意后先 `/crosscheck`（过程），再 `/verify`（实质）。

<strong>③ 收尾。</strong>打开 `/panel`，对关键项点「核实」；通过后才能 `/handoff` 或学术定稿。

> <strong>门禁含义：</strong>`ai-checked` 与跳过（skip）都不是完成证据。`/handoff` 与定稿认人审通过。模型口头「已经核对」不足为凭——核对清单与人审记录须留在项目中。

## 5.5 三种模式

用 `Shift+Tab` 在三种模式间循环切换。模式切换本身开销可忽略；效率取决于在正确模式中执行正确的下一步。

<figure class="pic">
<a href="/images/workshop/diagram-ch05-modes.svg"><img src="/images/workshop/diagram-ch05-modes.svg" alt="PsyClaw 三种模式 chat、analysis、academic" width="980" height="360" loading="lazy"></a>
<figcaption>图 5-2 三种模式：chat 初步探查、analysis 产出证据、academic 基于交接写稿；Shift+Tab 切换。</figcaption>
</figure>

- **chat**：轻量对话与资料整理，不强制研究流水线。适合初步探查、澄清，或作为切到 analysis / academic 前的缓冲。
- **analysis**：澄清 → 逐项方案 → 仪式批准 → 脚本 →（同意后）两道 AI 核查 → 人审 → 报告 → `/handoff`。优先产出可运行结果。
- **academic**：文献、初稿、格式、评审。消费 `analysis/HANDOFF.md` 与 `analysis/results/`；可用 `/ars` 或自然语言推进；定稿前再走过程 + 实质 + 人审。

模式选择 **简要分流**

- **仍在评估是否开展**：chat 或 analysis 里用 `/brainstorm` / `/grill`。
- **已确定进行数据分析**：切到 analysis：`/plan` → 仪式批准 → 脚本 → 核查 → Panel → `/handoff`。
- **已有人审通过的交接**：切到 academic 写稿；缺数字就切回 analysis 补算，而不是在写作模式重选主方法。
- **边界**：PsyClaw 组织可审计工作流；SPSS / R / Python 等仍负责真实计算。它不替代统计软件。

## 小结

宜长期保持的四条实践习惯

- **完成稳定安装后再开始**：锁定 Node 与 `psyclaw@0.30.2`；用 `check-updates` / `update` 维护整包。
- **凭据不进项目**：`/provider` 配置服务；密钥只在 `~/.psyclaw/agent`。
- **三层核查**：过程 `/crosscheck` → 实质 `/verify` → Panel 人审；人审通过后再 `/handoff`。
- **模式对任务**：`Shift+Tab`：chat 初步探查，analysis 贯通证据链，academic 基于交接写稿。

## 本章参考资料与延伸阅读

1. PsyClaw. 随包 README：安装、更新、国内镜像与命令入口（0.30.2）。
2. PsyClaw.《使用白皮书》v0.30.1：建仓配方、斜杠命令、Panel 三层核查与三种模式的完整说明。
3. npm. [psyclaw 发布页](https://www.npmjs.com/package/psyclaw) 与 npmmirror：用于核对版本与国内 registry。
