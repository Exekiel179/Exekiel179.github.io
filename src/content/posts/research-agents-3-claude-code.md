---
title: 科研智能体教程 3：Claude Code 基础
date: 2026-09-11
updated: 2026-12-28
tags: [智能体, 科研, Claude Code]
summary: 用 CLAUDE.md 写项目规则，用斜杠命令控制会话，再接上 skill、MCP 和 plan 模式。
series: 科研智能体教程
---

本章说明如何将 Claude Code 嵌入真实研究项目：分清即时交互与持久配置，以 Markdown / CLAUDE.md 约定规则，以全量 slash 与 plan 模式控制会话，以 skill 按需加载流程，并以 MCP（含传输方式与 MNE-MCP）接入真实分析软件。

<strong>如何将工作台建设为可维护的研究控制面？</strong>

- <strong>如何用 Markdown 与模型协作？</strong>即时交互与持久配置如何分工；`CLAUDE.md` 如何把稳定规则写进项目。
- <strong>CLI / Slash 管什么？</strong>启动前子命令与 flags、启动后全量目录（含 `/focus`）、并行与 plan 模式。
- <strong>Skill 为何优雅？</strong>五原则与可复用协议；渐进式披露如何对抗上下文腐化。
- <strong>MCP 如何接分析？</strong>传输方式与 Client/Server/Tools；以 MNE-MCP 为主做自然语言调用。

## 1. 使用 Markdown 与模型交流

Claude Code 的项目规则、技能说明与多数自定义命令，都以 **Markdown** 写成。`CLAUDE.md` 与 `SKILL.md` **不会被解释器执行**，只会被模型阅读；真正跑数据的是 Python / R / MNE / SPSS 等。应先以 Markdown 清晰表述约定，再讨论命令与扩展机制。

<figure class="pic">
<a href="/images/workshop/diagram-ch03-claude-md.svg"><img src="/images/workshop/diagram-ch03-claude-md.svg" alt="三层 CLAUDE.md：用户级、项目级、子目录级，以及工作空间 cwd" width="980" height="420" loading="lazy"></a>
<figcaption>图 3-1 Markdown 作为配置语言：三层规则文件 + 以 cwd 为根的工作空间。</figcaption>
</figure>

### 1.1 Markdown 基本语法

本节宜掌握下列标记；它们足以写清标题层级、步骤、代码与链接。

| 语法 | 写法示例 | 在 agent 配置中的用途 |
| --- | --- | --- |
| 标题 | `#` / `##` / `###` | 划分「目录约定」「禁止动作」等区块 |
| 列表 | `-` 或 `1.` | 步骤、检查项、审批触发条件 |
| 代码围栏 | 三反引号 + 语言标签 | 命令示例、脚本片段、输出契约 |
| 行内代码 | `` `path/to/file` `` | 路径、命令名、变量名（避免被当成普通词） |
| 链接 | `[文字](url)` | 指向协议、文档或仓库 |
| 表格 | `\| 列 \| 列 \|` | 对照口径、工具清单、验收标准 |

> <strong>基本区分：</strong>Markdown 属于配置语言而非程序语言。规则表述失当最多导致误解；脚本错误则可能导致运行失败或数据损坏。因此，稳定约定宜写入 `.md`，计算逻辑宜置于可复跑脚本。

### 1.2 工作空间：当前目录即上下文

Claude Code 以你启动时所在的<strong>当前工作目录（cwd）</strong>为项目根。它默认在该目录树内读写文件、运行命令；你用自然语言提到的路径，也相对这个根解释。

- **项目目录 = 共享记忆**：规则、数据字典、脚本、日志与产出都应落在仓库里；对话只是暂存区。
- **先 cd 再启动**：在错误目录开 `claude`，会读错 `CLAUDE.md`、写错输出路径。多项目并行时，每个终端对应一个项目根。

```bash
cd /path/to/your-study
claude                    # 在该项目根启动交互会话
claude "解释本仓库结构"   # 带初始问题启动
```

### 1.3 `/init`：创建项目级 CLAUDE.md

新项目可在会话中运行 `/init`（或由研究者手写同名文件）。它会扫描目录并生成一份初始版 `CLAUDE.md`。研究者应**亲自改成最小、可验证的规则**，不宜将一次自动扫描结果当成永久规范。

| 层级 | 路径 | 适合写什么 |
| --- | --- | --- |
| 用户级 | `~/.claude/CLAUDE.md` | 跨项目的个人偏好与惯用工具（通常不进 Git） |
| 项目级 | 项目根 `CLAUDE.md` | 目录约定、分析口径、禁止动作、审批规则（进 Git） |
| 子目录级（可选） | 如 `data/CLAUDE.md` | 仅在该子树工作时附加的局部约束（如 raw 只读） |

各层内容会**一起读入**，离启动目录越近的越晚读到。几层规则互相矛盾时，模型不一定听哪一层，所以要保持一致。变长时可用 `@docs/xxx.md` 把细则 import 进来，让根文件保持目录式骨架。

### 1.4 即时交互 vs 持久配置

理解 Markdown 与工作空间之后，宜先分清**从哪几个入口控制 Claude Code**。所有入口可归为两层：一次性的即时交互，与可复用的持久配置。

- **即时交互 · 一次有效**：包括两类：(a) 自然语言对话——直接说明当前任务；(b) Slash 命令——用 `/clear`、`/model`、`/permissions` 等控制会话状态。会话结束通常不形成项目资产。
- **持久配置 · 跨会话复用**：项目目录中的文件：`CLAUDE.md`（规则）、`.claude/skills/`（能力）、`.claude/agents/`（角色）、`.claude/settings.json`（设置）。一次写好，可跨人 / 跨会话共用，并可纳入 Git。

稳定的科研工作流通常由二者共同支撑：**持久配置定底盘**（规则、能力、目录约定写一次复用多次）；**即时交互处理临场任务**（提问、临时切模型、临时压缩上下文）。另有**启动前** CLI flags（如 `claude --model`、`--add-dir`）决定工作台以何种参数启动。

### 1.5 通过 CLAUDE.md 与模型交互

判断口径：**稳定且跨任务复用 → CLAUDE.md；任务流程且按需触发 → skill；一次性说明 → 当场说**。

- <strong>✓ 适合写入</strong>：目录约定 · 命名规则 · 输出格式 · 禁止动作 · 审批触发条件 · 主分析口径 · 术语对齐
- <strong>✗ 不该堆入</strong>：长篇步骤说明书 · 经常变化的状态 · 单次任务需求 · 大段示例代码（改放 skill / docs）

```markdown
# 项目根 CLAUDE.md（精简示例）

## 目录约定
- data/raw/      原始数据，只读
- data/derived/  派生数据（带日期后缀）
- scripts/       可复现脚本
- outputs/       表 / 图 / 报告
- notes/         计划、审批与审查记录

## 禁止动作
- 不要修改 data/raw/ 下任何文件
- 不宜在没有 notes/review.md 时写最终结论段
- 不宜将相关直接写成因果

## 审批触发条件（必须停下）
- 删除样本 · 重编码变量 · 切换主模型 · 修改预注册口径
```

> <strong>关键区别：</strong>对话历史是暂存区；项目文件才是可复查记录。参数、数据版本、人工决定与最终结果不要只留在聊天里。

> <strong>练习：为真实项目配置一份 CLAUDE.md</strong>（约 10 分钟）
>
> **做什么** ① `cd` 到你的研究项目根<br>② 运行 `/init` 或手写 `CLAUDE.md`<br>③ 填四块：背景 / 目录约定 / 主分析口径 / 禁止动作<br>④ 加 1–2 条审批触发条件<br>⑤ 用 `/memory` 确认被读取，并让 agent 复述规则
>
> **验证做对了** ① `/memory` 能看到项目根 `CLAUDE.md`<br>② 复述能点出至少一条禁止动作<br>③ 文件保持精简（建议 \< 100 行）
>
> **卡住看哪里** 看不到文件 → 必须在项目根，文件名严格为 `CLAUDE.md`<br>不遵守 → 规则太抽象，改成具体路径与动词<br>越写越长 → 大段说明挪到 `docs/`，用 `@` import

## 2. 通过 CLI 与 slash 调用内置命令

控制面分两层：**启动前**用 CLI 子命令与 flags 决定模型、目录、权限与后台会话；**启动后**用 slash 管理会话状态、视图、工具连接与审查。下列依据官方 [CLI reference](https://code.claude.com/docs/en/cli-reference) 与 [commands](https://code.claude.com/docs/en/commands)（2026 文档，含 v2.1.2xx 更新）整理。可用性随平台、套餐与版本变化；以本机 `claude --help`、`/help` 为准。

### 2.1 启动前：CLI 子命令与常用 flags

#### A. 会话入口

| 命令 | 作用 | 用法 |
| --- | --- | --- |
| `claude` | 启动交互式会话 | 日常默认入口 |
| `claude "query"` | 带初始问题启动 | 快速进入具体任务 |
| `claude -p "query"` | print mode：执行后退出（可接管道） | 脚本 / 批处理 / CI |
| `claude -c` / `--continue` | 继续当前目录最近一次会话 | 长任务中断后续接 |
| `claude -r <id\|name>` / `--resume` | 按 ID 或名称恢复会话 | 跨天接回同一分析 |
| `claude -n "名称"` / `--name` | 为会话设显示名 | 便于 `/resume` 辨认 |
| `claude -w <name>` | 在独立 Git worktree 中开实验台 | 并行探索；见 2.3 节 |
| `claude --bg "任务"` | 以后台 agent 启动并立即返回会话 ID | 长跑任务；用 `claude agents` 监控 |
| `claude --version` · `claude update` | 查看 / 升级版本 | 故障排查与对齐版本 |

#### B. 认证、诊断与配置管理

| 命令 | 作用 |
| --- | --- |
| `claude auth login` · `logout` · `status` | 登录 / 登出 / 查看认证状态（可加 `--console`、`--sso`） |
| `claude doctor` | 终端只读诊断（安装、设置、Remote Control 资格等）；会话内可修复版用 `/doctor` |
| `claude mcp …` | 添加 / 列表 / OAuth 登录 MCP（`login` / `logout`） |
| `claude plugin …` | 安装、启停插件（别名 `plugins`） |
| `claude import [codex\|gemini\|cursor]` | 从其他 coding agent 导入配置（可 `--dry-run`） |
| `claude setup-token` | 生成 CI / 脚本用的长效 OAuth token（需订阅） |
| `claude purge [path]` | 清除某项目本地会话状态（慎用；可先 `--dry-run`） |

#### C. 后台会话与并行监控

| 命令 | 作用 |
| --- | --- |
| `claude agents` | 打开 agent 视图，监控 / 调度并行后台会话（`--json` 便于脚本） |
| `claude attach <id>` | 把某后台会话接到当前终端 |
| `claude logs <id>` · `stop` · `rm` · `respawn` | 查看输出、停止、移除列表项、带对话重启后台会话 |
| `claude daemon status` · `stop` | 诊断 / 停止后台会话监督进程 |
| `claude remote-control` | 以服务模式接受来自 claude.ai / App 的 Remote Control |
| `claude ultrareview [target]` | 非交互深度审查，结果打到 stdout（可 `--json`、`--post`） |

#### D. 高频启动 flags

| Flag | 作用 | 用法 |
| --- | --- | --- |
| `--model` | 指定本会话模型（覆盖默认） | 区分高成本推理与整理 |
| `--effort` | `low\|medium\|high\|xhigh\|max\|ultracode` | 控制推理强度（不持久） |
| `--advisor` | 启用第二模型顾问（如 `opus`） | 关键节点求第二意见 |
| `--add-dir` | 额外授权工作目录 | 跨项目读共享字典 |
| `--permission-mode` | `default\|acceptEdits\|plan\|auto\|dontAsk\|bypassPermissions` 等 | 按风险收紧；科研常用先 `plan` |
| `--mcp-config` · `--plugin-dir` | 加载 MCP / 临时插件 | 演示时隔离配置 |
| `--chrome` / `--no-chrome` | 启停浏览器集成 | 网页核验时按需 |
| `--bare` | 最小模式：跳过 hooks/skills/MCP/CLAUDE.md 等自动发现 | 脚本化、对照实验 |
| `--max-budget-usd` · `--max-turns` | print mode 预算 / 轮次上限 | 防止批处理失控 |
| `--output-format` | `text\|json\|stream-json`（配合 `-p`） | 对接下游脚本 |

> <strong>安全提示：</strong>`--dangerously-skip-permissions` / `bypassPermissions` 仅用于可丢弃沙盒或 CI。真实科研项目不要默认开启。完整 flag 列表见官方文档；`claude --help` 不会列出全部 flag。

### 2.2 启动后：Slash 命令全量目录（按最新文档）

输入 `/` 可筛选命令。部分命令受平台 / 套餐隐藏；少数需打全名才出现（如 `/heapdump`、`/rate-limit-options`）。

#### 帮助、诊断、账号与初始化

| 命令 | 作用 |
| --- | --- |
| `/help` · `/powerup` | 查看可用命令；互动式功能速览课。 |
| `/init` | 生成项目 `CLAUDE.md`；可引导 skills / hooks；发现 Codex/Gemini 配置时可转 `/import`。 |
| `/doctor`（别名 `/checkup`） | 可修复的安装 / PATH / 设置 / 扩展体检；改动前确认。 |
| `/status` · `/release-notes` · `/insights` | 状态页、变更说明、本机使用分析报告。 |
| `/login` · `/logout` | Anthropic 账号登录 / 登出。 |
| `/privacy-settings` · `/upgrade` · `/passes` | 隐私设置、升档、分享试用（视账号资格）。 |
| `/ide` · `/desktop`（别名 `/app`）· `/mobile` | IDE 集成、续接到桌面端、显示移动端下载二维码。 |
| `/install-github-app` · `/install-slack-app` · `/web-setup` | 安装 GitHub / Slack 应用，或连接网页端 GitHub。 |
| `/team-onboarding` | 根据近 30 天用法生成团队上手指南。 |

#### 会话、上下文、视图与可回退

| 命令 | 作用 |
| --- | --- |
| `/clear`（别名 `/reset`、`/new`） | 新对话；旧会话可用 `/resume` 找回。 |
| `/compact [说明]` · `/autocompact` | 压缩对话；设置自动压缩阈值（如 `500k` / `auto`）。 |
| `/context [all]` | 可视化上下文占用；`all` 展开明细。 |
| `/resume`（别名 `/continue`）· `/recap` · `/export` | 恢复会话、一行摘要、导出纯文本。 |
| `/rewind`（别名 `/checkpoint`、`/undo`） | 对话与/或代码回检查点；科研中先 `/diff`。 |
| `/branch` · `/fork` · `/subtask` | 会话分叉、复制后台会话、委派回传子任务。 |
| `/btw` · `/rename` · `/copy [N]` | 旁问（不进主历史）、命名、复制最近第 N 条回复。 |
| `/add-dir` · `/cd` | 追加可访问目录，或迁移会话工作目录。 |
| `/focus` | **聚焦视图**：只显示上一句提示、工具调用一行摘要（含 diff 统计 / 子代理数）与最终回复。仅 fullscreen 渲染可用；选择跨会话保留，也可用设置 `viewMode` 覆盖。 |
| `/tui [default\|fullscreen]` | 切换终端渲染器；`fullscreen` 为无闪烁 alt-screen（`/focus` 依赖它）。 |
| `/theme` · `/color` · `/statusline` · `/scroll-speed` · `/keybindings` · `/terminal-setup` | 主题、提示条颜色、状态栏、滚轮速度、快捷键、终端换行绑定。 |
| `/exit`（别名 `/quit`）· `/stop` | 退出 CLI；在已附着后台会话中，`/exit` 仅脱离，`/stop` 停止该后台会话。 |

#### 模型、权限与用量

| 命令 | 作用 |
| --- | --- |
| `/model` · `/effort` | 切换模型与推理强度（含 `ultracode` 等）；可会话内生效。 |
| `/advisor` | 启停第二模型顾问（`opus` / `sonnet` / `fable` 等）。 |
| `/fast [on\|off]` | 快速模式开关。 |
| `/permissions`（别名 `/allowed-tools`）· `/sandbox` | allow / ask / deny 与沙盒；可含 auto mode 规则。 |
| `/auto-mode-setup` | 根据项目与近期会话起草 auto mode 环境规则（Pro/Max/Team）。 |
| `/fewer-permission-prompts` | 根据高频只读调用生成 allowlist 建议；须人工逐条审查。 |
| `/usage`（别名 `/cost`、`/stats`） | 会话费用、套餐额度与活动统计。 |
| `/usage-credits` · `/rate-limit-options` | 额度用尽时的加量 / 等待续跑 / 升档选项。 |
| `/voice [hold\|tap\|off]` | 语音输入（需 claude.ai 账号）。 |

#### 记忆、设置与导入

| 命令 | 作用 |
| --- | --- |
| `/memory` | 编辑 `CLAUDE.md`、管理 auto memory。 |
| `/config`（别名 `/settings`） | 设置界面；也可 `/config key=value` 直写。 |
| `/hooks` | 查看工具事件 hook；配置文件应进版本控制。 |
| `/import [codex\|gemini\|cursor]` | 从其他工具导入指令、MCP、skills 等（Cursor 导入需较新版本）。 |
| `/setup-bedrock` · `/setup-vertex` | 云厂商认证向导（需对应环境变量后菜单才显示）。 |

#### Skills、插件、MCP 与代理

| 命令 | 作用 |
| --- | --- |
| `/skills` · `/reload-skills` · `/skill-doctor` | 列表 / 重扫磁盘 skills / 看上下文成本与使用频率。 |
| `/plugin` · `/reload-plugins` | 插件管理；热重载（MCP 变更可能需 `--force`）。 |
| `/mcp` | 交互列表，或 `reconnect\|enable\|disable` 指定 server。 |
| `/agents` · `/list-agents`（别名 `/peers`） | 子代理提示；跨会话可联系的 agent 列表。 |
| `/artifacts` | 列出 / 附加 Artifacts（账号与版本支持时）。 |
| `/chrome` | 配置 Claude in Chrome。 |

#### 工作流、并行与远程

| 命令 | 作用 |
| --- | --- |
| `/plan [描述]` · `/goal` | 进入 plan 模式；设置跨轮持续目标。 |
| `/loop`（别名 `/proactive`）· `/schedule`（别名 `/routines`） | 会话内重复提示；云端例行任务。 |
| `/background`（别名 `/bg`）· `/tasks`（别名 `/bashes`） | 整会话转后台；管理本会话后台工作。 |
| `/batch <指令>` | 大规模同类改动拆单元，各 worktree 并行并开 PR。 |
| `/deep-research` | 分发检索并形成带引用报告；关键主张仍须核原文。 |
| `/workflows` · `/workflow-authoring` | 工作流进度视图；编写动态 workflow 脚本参考。 |
| `/teleport`（别名 `/tp`）· `/remote-control`（别名 `/rc`）· `/remote-env` | 拉取网页会话、开放远程控制、选择云端环境。 |
| `/autofix-pr` | 云端会话盯 PR：CI 失败或评论时自动修（需 `gh`）。 |

#### 审查、验证、设计与诊断

| 命令 | 作用 |
| --- | --- |
| `/diff` | 查看工作区改动（含 agent 已改内容）。 |
| `/code-review`（别名 `/review`、`/ultrareview`） | 审查 diff / PR；可 `--fix`、`--comment`；`ultra` 为云端多 agent 深审。 |
| `/simplify` · `/security-review` | 清理向审查；相对默认分支的安全风险。 |
| `/verify` · `/run` · `/run-skill-generator` | 实际跑起来验证；生成项目专用 run/verify skill。 |
| `/debug` · `/bug`（别名 `/share`）· `/feedback` | 调试日志；反馈（注意脱敏）。 |
| `/claude-api` | API 迁移、提示审计、成本优化、eval 等 bundled skill。 |
| `/dataviz` · `/design` · `/design-sync` | 图表设计指导；UI 画板草稿；同步设计系统（视账号）。 |
| `/heapdump` | 内存快照诊断（菜单隐藏，需打全名；勿分享含凭证的 heapsnapshot）。 |

> <strong>上手建议：</strong>① `/tui fullscreen` → `/focus` 看精简回放；② `/context` 看上下文膨胀；③ `/plan` 后再动手；④ `/diff` → 决定是否 `/rewind`。会话很长仍同一任务 → 先落盘再 `/compact`；问题或数据版本已变 → 更新项目文件后 `/clear`。

### 2.3 附录：并行、分支、视图与可回退命令族

下列命令常一起用：worktree / `/batch` 管隔离；`/branch` · `/fork` · `/subtask` 管分叉；`/diff` · `/rewind` 管回退；`/focus` · `/tui` 管阅读界面；`/loop` · `/hooks` 管重复与钩子。

#### A. Worktree 与多开实验台

`claude -w <name>` 提供**物理隔离 + 分支隔离 + 上下文隔离**的临时实验台。适合并行探索、敏感性分析、审稿修改、文献综述分工。

```bash
# 创建并进入名为 robust-check 的独立环境
claude -w robust-check

# 后台启动长任务，再用 agents 监控
claude --bg "复跑 scripts/descriptives.R 并写 outputs/tables/"
claude agents
```

- **数据清洗 + 建模并行**：主目录跑回归；另开 `claude -w data-cleaning` 处理新到的访谈或 CSV。
- **对比统计方案**：`claude -w robust-check` 试稳健回归 / 替代变量；不行就丢弃。
- **审稿回复 + 正文修改**：主目录保留原模型环境；`claude -w reviewer-response` 专门处理 response letter。
- **双 agent 写综述**：主目录规划框架，worktree 填具体文献、引用、段落。

> <strong>边界：</strong>`-w` / `--bg` 是探索与长跑通道，**不是免审查通道**。结果须经审查与确认再合回主流程。

#### B. `/batch`、后台与会话分支

<strong>`/batch`。</strong>把大规模同类改动拆成独立单元，审批后在各自 worktree 后台执行并开 PR。

<strong>`/background` · `/tasks` · `claude agents`。</strong>会话转后台，或在终端监控并行会话。

<strong>`/branch` · `/fork` · `/subtask`。</strong>分叉探索、复制后台会话、委派回传子任务。

#### C. `/focus` · `/diff` · `/rewind` · `/loop` · `/hooks`

| 命令 | 科研用法 | 注意 |
| --- | --- | --- |
| `/focus` | 长回合后快速回看“做了什么、改了哪些、最终答了什么” | 需 `/tui fullscreen`；VS Code 另有独立 Focus 开关 |
| `/diff` | 交付或回退前核对改动 | 先看 diff，再决定是否接受修复 |
| `/rewind` | 探索走偏时回检查点 | 重要未提交结果先另存 |
| `/loop` | 周期性重复同一提示 | 设间隔与预算；勿对写数据裸跑 |
| `/hooks` | 审查工具事件钩子 | 改变默认行为，应进版本控制 |

## 3. 为什么 skill 是智能体最优雅的概念

长提示词可向模型说明拟执行的任务，但难以在多任务、多项目中稳定复用。Skill 将**任务协议**写成可版本控制的目录：需要时加载，用完不再占满上下文。

<figure class="pic">
<a href="/images/workshop/diagram-ch03-skill-layers.svg"><img src="/images/workshop/diagram-ch03-skill-layers.svg" alt="Skill 三层渐进式披露：元数据、SKILL.md、参考与脚本" width="980" height="360" loading="lazy"></a>
<figcaption>图 3-2 Skill 的渐进式披露：L1 索引常驻，L2 触发时加载，L3 用到再打开。</figcaption>
</figure>

### 3.1 重要：复杂工作需要可复用协议

科研中大量工作具有结构化特征——量表审查、缺失诊断、APA 结果骨架、文献核验。将其写成 skill，即相当于为 agent 提供一份**带停机条件的操作手册**：明确输入、输出位置，以及何时必须请求人工审批。复杂工作因此可交接、可审查，而不依赖某次对话中的即兴安排。

### 3.2 简洁：渐进式披露与上下文腐化

对话过长时，旧结论、失效假设与重复说明会混杂，模型更难区分哪些仍有效——此现象常称为<strong>上下文腐化（context rot）</strong>。Skill 以 <strong>progressive disclosure（渐进式披露）</strong>控制加载：

<strong>第一层 · 元数据常驻。</strong>仅 `name` / `description` 用于路由，上下文开销极小。

<strong>第二层 · SKILL.md 正文按需。</strong>仅在触发后读取步骤与决策点。

<strong>第三层 · 脚本 / 参考 / 模板再按需。</strong>大块资料置于 `references/`、`scripts/`、`assets/`，用到再打开。

Prompt debt **大段提示词的五个问题**

- **昂贵**：每轮重输，token 成本累积
- **脆弱**：长对话中早期规则被淹没
- **混乱**：多任务规则挤在一段里难以分流
- **难维护**：改一步往往要重写整段
- **难复用**：难以平稳迁移到下一项目

### 3.3 简单：安装与编写

一个 skill 至少是「一个目录 + `SKILL.md`」。最简 frontmatter 只需清晰的 `description`（何时用 / 何时不用）。

```text
my-skill/
├─ SKILL.md
├─ scripts/          # 可选
├─ references/       # 可选
└─ assets/           # 可选
```

| 位置 | 作用域 |
| --- | --- |
| `~/.claude/skills/` | 用户级，跨项目 |
| 项目根 `.claude/skills/` | 项目级，可进 Git |
| 插件包内 `skills/` | 随 plugin 分发 |

安装可用 marketplace（推荐）、手动复制目录，或仓库提供的一行命令。安装完成后用 `/skills` 确认，再显式调用一次。

```text
/plugin marketplace add anthropics/skills
/plugin install <plugin-name>@anthropics-skills
/skills
```

#### 附录：skill 仓库（浏览入口）

| 来源 | 地址 | 说明 |
| --- | --- | --- |
| Anthropic 官方 skills | [github.com/anthropics/skills](https://github.com/anthropics/skills) | 标杆示例；可作 marketplace |
| Claude Skills Marketplace | [claudeskills.info](https://claudeskills.info/) | 第三方目录，须自行评估安全性 |
| LobeHub Skills | [lobehub.com/skills](https://lobehub.com/skills) | 跨工具 skill 索引 |
| mattpocock/skills | [github.com/mattpocock/skills](https://github.com/mattpocock/skills) | grill / review / handoff 等方法论技能 |

> <strong>安全提醒：</strong>第三方 skill 的执行权限大致等同于授予 Claude Code 的权限。安装前通读 `SKILL.md`，确认无异常网络回传、覆盖写与密钥读取。

#### 附录：科研 skill 推荐

| 类型 | 项目 | 入口 |
| --- | --- | --- |
| 文献与证据 | claude-scholar | [yy/claude-scholar](https://github.com/yy/claude-scholar) |
| 审稿与复现审查 | Claude Skills for Academic Research | [lcrawfurd/claude-skills](https://github.com/lcrawfurd/claude-skills) |
| 全流程学术流水线 | academic-research-skills（ARS） | [Imbad0202/academic-research-skills](https://github.com/Imbad0202/academic-research-skills) |
| 实验执行与解释边界 | experiment-agent | [Imbad0202/experiment-agent](https://github.com/Imbad0202/experiment-agent) |

### 3.4 自己写 skill：五原则 + 完整示例

写 skill 不需要复杂工具：建目录、写 `SKILL.md`、放到 skills 路径。能否写出“稳定可复用”的 skill，取决于是否遵循下列五条原则。

<strong>① 先写任务边界。</strong>明确解决什么、<em>不</em>解决什么。description 中的 do / don't 决定何时触发。

<strong>② 再写输入输出契约。</strong>输入是哪类文件 / 目录 / 问题；输出写到哪个目录、何种格式与命名。

<strong>③ 规定停机条件。</strong>缺字段、删样本、重编码、切换主分析等高风险动作——是直接停止请人，还是写入决策请求文件。

<strong>④ 把稳定资料外置。</strong>大块参考、模板、脚本放入 `references/`、`scripts/`、`assets/`，保持 `SKILL.md` 轻量。

<strong>⑤ 加可验证标准。</strong>例如“产出必须写入 `outputs/`”“记录到 `logs/run_log.md`”“不得覆盖 `data/raw/`”，便于机械核查。

```markdown
# 一个科研 skill 最少应回答的 6 个问题

1. 这个 skill 解决什么任务？
2. 它需要读哪些输入？
3. 它的输出应该写到哪里？
4. 哪些行为必须停下来请求人工审批？
5. 如何判断“它做完了”？
6. 做错时怎么记录失败？
```

下面以心理学研究为例。量表方向、操作化、效应量、设计匹配、因果边界与人工审批若前置为 skill 规则，表现通常明显优于“通用模型 + 一次性长提示词”。

```text
---
name: psych-research-auditor
description: Use when the user is doing psychology research, especially study design review, scale quality checks, hypothesis operationalization, effect-size reporting, preregistration alignment, or APA-style result interpretation. Good for survey studies, experiments, mediation/moderation models, and reproducibility audits. Do not use for casual mental-health advice or therapy.
---

# Psychology Research Auditor

## When to use

- 心理学、教育心理、行为科学、实验研究
- 量表 / 信度 / 效度 / 操纵检验 / 样本量 / 效应量 / APA 报告审查
- 把研究问题拆成可审计的分析路径

## When not to use

- 个人心理咨询或治疗建议
- 与研究设计无关的普通写作润色
- 没有数据、没有研究问题却要求直接下因果结论

## Core workflow

1. 明确研究问题与假设
2. 检查变量操作化是否清晰
3. 检查量表与测量质量
4. 检查研究设计（实验 / 问卷 / 纵向 / 横断）
5. 检查样本量、缺失、排除标准
6. 检查统计路径是否与假设匹配
7. 输出 APA 风格的结果骨架
8. 标出必须人工审批的节点

## Decision points

- 需要删样本时必须停止并请求批准
- 需要修改量表计分规则时必须停止并请求批准
- 需要将相关结果写成因果解释时必须明确警告

## Output contract

- notes/psych_design_audit.md
- outputs/tables/scale_quality_table.csv
- outputs/tables/analysis_path_table.csv
- notes/decision_request.md（如触发审批）

## Special rules

- 先报告效应量，再解释统计显著性
- 区分探索性分析与验证性分析
- 不把量表分数自动视为间隔变量，必要时提醒测量假设
- 对 mediation / moderation 给出识别前提与局限说明

## Resources

- APA 结果模板见 references/reporting_rules.md
- 常见效应量换算见 references/common_effect_sizes.md
- 自动检查量表条目方向：scripts/check_scale_reliability.py
```

### 3.5 Skill 初次尝试

> <strong>练习：安装或编写一个最小 skill 并调用一次</strong>（约 10 分钟）
>
> **做什么** <strong>路径 A（安装）：</strong><br>`/plugin marketplace add anthropics/skills`<br>安装任一官方示例 → `/skills` → 显式调用一次<br><br><strong>路径 B（自写）：</strong><br>在 `~/.claude/skills/apa-ref-check/` 写 \< 80 行 `SKILL.md`（description + When to use + Workflow + Output contract）→ 重启或重载 → 用真实参考文献触发
>
> **验证做对了** ① `/skills` 列表中可见<br>② 触发后按 workflow 执行，而非无结构闲聊<br>③ description 中的禁用场景被避开
>
> **卡住看哪里** 列表没有 → YAML frontmatter 语法或路径错误<br>触发平淡 → description 缺少具体触发词<br>想卸载 → `/plugin uninstall` 或删除对应目录

### 3.6 多个 skill 组成 plugin

<strong>Skill 是一种能力；Plugin 是一组能力的安装包。</strong>Plugin 可打包多个 skill、子代理、自定义命令，乃至 MCP 配置，经 marketplace 一次安装即可完成整套配置。

Skill vs Plugin **能力单元与分发单元**

- **Skill**：`SKILL.md` + 可选 scripts/references/assets；触发后加载，完成单一任务。
- **Plugin**：多个 skill / agents / commands / MCP 配置的分发单元。
- **ARS 示例**：`academic-research-skills` 将 deep-research、paper、reviewer、pipeline 等打包，一次安装即可按命令触发流水线。
- **管理**：`/plugin marketplace add …` → `/plugin install …` → `/plugin` 启停与卸载。

## 4. 标准化扩展接口：MCP 的由来与结构

模型默认只会生成文本。要让它查天气、读邮箱、跑脑电或调 SPSS，需要<strong>工具调用（tool call）</strong>：模型发出结构化请求，由运行环境真正执行，再把结果送回下一轮推理。MCP 把这类接入标准化。

### 4.1 模型为什么能查天气？从 tool call 说起

<strong>① 推理。</strong>模型判断“需要外部信息 / 动作”，而不是直接编造数字。

<strong>② 发起 tool call。</strong>生成带名称与参数的调用请求（例如天气 API、读文件、MCP 工具）。

<strong>③ 观察结果。</strong>Harness 执行工具，把返回内容写入上下文。

<strong>④ 再推理。</strong>基于真实返回继续回答、纠错或请求人工确认。

> <strong>科研含义：</strong>在缺乏真实工具时，模型仍可能给出看似合理的统计或 ERP 数字——往往属于幻觉生成。接入 MCP 之后，数字应来自实际软件运行；模型负责组织步骤与解释，研究者负责口径与结论。

### 4.2 MCP 基本概念：Client / Server / Tools

<strong>MCP（Model Context Protocol）</strong>是连接模型与外部系统的开放协议。宜区分三个角色：

- <strong>Client（发起方）</strong>：**Claude Code**：发现工具、发起调用、把结果纳入对话。
- <strong>Server（提供方）</strong>：如 **MNE-MCP** / **SPSS-MCP**：暴露能力清单与 schema，不负责闲聊。
- <strong>Tools（动作）</strong>：如 `mne_load_raw`、`mne_filter`：有明确输入输出的可调用能力。

流程：Client 询问可用工具 → Server 列出 Tools → Client 调用 → Server 返回结构化结果。配置可写在用户级或项目根 `.mcp.json`（密钥用环境变量，勿进 Git）。详见 [modelcontextprotocol.io](https://modelcontextprotocol.io/) 与 [Claude Code MCP 文档](https://code.claude.com/docs/en/mcp)。

常用传输方式如下；新项目优先选择受支持的 HTTP 或本地 stdio，SSE 仅在服务端明确要求兼容时使用：

| 传输方式 | 场景 | 典型示例 |
| --- | --- | --- |
| <strong>stdio（本地进程）</strong> | server 是本机运行的命令 | MNE-MCP、本地数据库桥、文件系统、本地脚本；SPSS-MCP 同属此类 |
| <strong>HTTP（远程服务）</strong> | server 是云端服务 | Notion、GitHub、Sentry 等 SaaS |
| **WebSocket** | 需要服务器主动推送事件的远程服务 | 事件流；普通请求-响应仍优先 HTTP |
| <strong>SSE（兼容模式）</strong> | 历史遗留远程方式 | 仅在服务端文档明确要求时使用；新接入优先 HTTP |

```bash
# 通用添加方式（终端，非会话内）
claude mcp add --transport stdio <name> -- <command> [args...]
claude mcp list
# 会话内：/mcp 查看连接与授权状态
```

### 4.3 用自然语言安装并调用 MCP：以 MNE-MCP 为例

[MNE-MCP](https://github.com/Exekiel179/MNE-MCP) 将 [MNE-Python](https://mne.tools/) 的 EEG/MEG 流程封装为 MCP server（读数据、滤波、ICA、ERP、时频、源定位等）。同族的 [SPSS-MCP](https://github.com/Exekiel179/SPSS-MCP) 把 IBM SPSS 统计执行接进同一套协议——一个偏脑电，一个偏问卷/实验统计，接入方式同源。

MNE-MCP **自然语言组织全流程，每步仍可核对**

- **持久会话**：数据加载一次，多步操作可复用内存对象；可用会话信息工具查看当前 Raw / Epochs 等。
- **可视化驱动**：绘图类工具常将 PNG 落盘，便于当场读图核对。
- **代码透明**：许多步骤回传等效 MNE-Python 代码，便于写入方法与复现包。
- **配套 skill**：仓库可附带分析向 skill / critic 类角色；安装后仍须审查权限与行为。

| 阶段 | 代表工具（示例） | 能做什么 |
| --- | --- | --- |
| 状态 / 会话 | `mne_check_status` · `mne_session_info` | 检查环境、查看会话对象 |
| 读数据 | `mne_load_raw` | 加载常见 EEG/MEG 格式 |
| 预处理 | `mne_filter` · `mne_set_montage` | 滤波、导联、坏导处理 |
| ICA / ERP | `mne_fit_ica` · `mne_make_epochs` · `mne_average_evoked` | 去伪迹、分段、叠加平均 |
| 导出 | `mne_save` | 按约定保存中间 / 最终对象 |

安装（以仓库当前说明为准；安装完成后重启 Claude Code，并用 `/mcp` 确认连接）：

```bash
git clone https://github.com/Exekiel179/MNE-MCP.git
cd MNE-MCP
pip install -e ".[ica]"    # 高级能力可按文档改用 ".[full]"
mne-mcp setup              # 写入 MCP 配置并安装配套技能（若提供）
mne-mcp status
# 进入 claude 后执行：/mcp
```

自然语言提示示例（agent 选择工具、回传图与等效代码；由研究者核对参数与图）：

```text
「加载 sub-01_raw.fif，做 1–40 Hz 带通 + 50 Hz 陷波，再跑 ICA 去眼电」

「按 target 事件分段（-0.2~0.8 s），叠加平均，画 100/200/300 ms 的 ERP 地形图」

「先只检查 mne 环境状态与当前会话对象，不要改任何文件」
```

> <strong>练习：接入 MNE-MCP 并用自然语言完成一步分析</strong>（约 10–15 分钟）
>
> **做什么** ① 按上文安装并 `mne-mcp status`<br>② 重启后进入 `claude`，执行 `/mcp` 确认 `mne` 已连接<br>③ 用一条**只读或低风险**指令（如检查状态 / 列出数据文件）验证调用<br>④ 若有练习数据，再尝试「加载 → 滤波」两步，并要求保存等效代码与输出路径
>
> **验证做对了** ① `/mcp` 显示 connected（或等价健康状态）<br>② 回复中有真实工具返回，而非无工具依据的数字<br>③ 能指出输出文件或等效 MNE 代码位置
>
> **卡住看哪里** status 失败 → 检查 Python / MNE 依赖与安装路径<br>/mcp 失败 → 重跑 setup；检查配置 JSON 语法后重启<br>无脑电环境 → 可改读 SPSS-MCP 文档作同构练习（Windows + SPSS）

> <strong>边界：</strong>MCP 解决执行层，不替代研究设计、伦理、变量构念与结论签字。工具返回仍须回到参数、脚本与图中核对。

## 5. 使用 Plan 模式，避免模型做无用功

复杂改动若直接让模型动手，常见失败模式是：尚未摸清代码 / 数据边界就大范围编辑，随后反复返工。官方工作流建议：大型变更前先进入 **plan mode**（`/plan`）——先探索与成文方案，经人确认后再执行。

<figure class="pic">
<a href="/images/workshop/diagram-ch03-plan-mode.svg"><img src="/images/workshop/diagram-ch03-plan-mode.svg" alt="Plan 模式：Explore、Plan、Human Approve、Execute" width="980" height="380" loading="lazy"></a>
<figcaption>图 3-3 Plan 模式四步：探索 → 成文方案 → 人工批准 → 再执行，用以削减无效改动。</figcaption>
</figure>

<strong>Explore。</strong>只读摸清目录、依赖、数据约定与既有脚本；此时不宜改写原始数据或主分析口径。

<strong>Plan。</strong>用 `/plan` 形成可审查方案：步骤、风险、停止条件、预期产物路径。

<strong>Approve（红门）。</strong>研究者确认范围、权限与验收标准；未批准则退回修改计划。

<strong>Execute。</strong>按批准方案执行；中途偏离时用 `/diff` / `/rewind` 纠偏，而不是继续堆补丁。

> <strong>建议：</strong>Plan 模式不是拖延，而是把“模型瞎忙”的成本前置为可审批的方案成本。涉及删样本、重编码、切换主模型时，方案里必须显式写出人工门禁。

```markdown
# 示例：先计划，再动手
/plan 为 scripts/ 下描述统计脚本补充日志与输出路径约定；
不要改 data/raw/；列出将触及的文件与验收命令后再执行
```

## 小结

把控制面写进项目，而不是写进聊天

- **即时 vs 持久**：对话 / slash 管临场；`CLAUDE.md` / skills / settings 管跨会话底盘。
- **CLI + Slash 全量**：含 agents/后台、/focus、/tui 等最新命令；worktree / batch / branch / rewind 管隔离与回退。
- **Skill / Plugin**：五原则 + 渐进式披露；plugin 打包分发多能力。
- **MCP + Plan**：传输方式清晰；MNE-MCP 为主；大改动先 `/plan` 再执行。

## 本章参考资料与延伸阅读

1. Anthropic Docs. [Claude Code overview](https://docs.anthropic.com/en/docs/claude-code/overview)、[CLI reference](https://code.claude.com/docs/en/cli-reference)、[commands](https://code.claude.com/docs/en/commands)、[Memory](https://docs.anthropic.com/en/docs/claude-code/memory)。
2. Anthropic. [anthropics/skills](https://github.com/anthropics/skills)：官方 skill / marketplace 示例。
3. Model Context Protocol. [modelcontextprotocol.io](https://modelcontextprotocol.io/) 与 Claude Code [MCP 文档](https://code.claude.com/docs/en/mcp)。
4. MNE-MCP：[Exekiel179/MNE-MCP](https://github.com/Exekiel179/MNE-MCP)；SPSS-MCP：[Exekiel179/SPSS-MCP](https://github.com/Exekiel179/SPSS-MCP)；分析库 [MNE-Python](https://mne.tools/)。
5. 科研 skill 套件示例：[academic-research-skills](https://github.com/Imbad0202/academic-research-skills)、[mattpocock/skills](https://github.com/mattpocock/skills)。
