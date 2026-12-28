---
title: 科研智能体教程 4：把人工审批写进科研流程
date: 2026-09-11
updated: 2026-12-28
tags: [智能体, 科研, Claude Code]
summary: 从目标、计划、执行到审查，每一步都留下文件。删样本、换模型、下结论之前，必须停下来等人批准。
series: 科研智能体教程
---

本章将前述工具能力置于研究流程之中：从目标、材料与执行，到结果审查与结论，每一步均须具备明确产物、责任归属与可回看的记录。

<strong>让关键判断停在研究者手里</strong>

- **五类决策永远不外包**：删样本 / 重编码变量 / 切换主分析 / 论文结论 / 对外发布——agent 可以准备材料，**审批权必须在人**。
- **角色越少越清楚**：Planner 拆任务 / Executor 执行 / Critic 审查 / Human 审批。**不宜由 executor 兼任 planner 与 critic**，以免角色目标相互覆盖。
- **每一轮都要产生文件**：计划、脚本、表图、审查、审批、报告全部落盘——仅落盘材料可被复现与追责；聊天中的笼统肯定不足以构成证据。

## A · 理念：HITL 不是装饰，是流程本身

### A.1 什么是 HITL：从航空到 AI

<strong>HITL（Human-in-the-loop，人在回路）</strong>借自工程安全领域。最早出现在 20 世纪 50–60 年代的航空控制与导弹制导研究——飞机能自动驾驶，但在起降、紧急切换、目标识别等高风险节点必须保留人类操作员"在回路中"由人做最终决定。这一思路后来被医疗（手术机器人）、核电（控制室操作）、自动驾驶（接管机制）等高风险领域沿用。

将 HITL 引入 AI 工作流，其含义相同：**系统自动执行大部分步骤，但在影响结论可信度的关键节点必须停下等待人类批准**。它不等于“AI 完成后由人粗略浏览一遍”——那只是事后审阅，无法阻止已经发生的错误。规范的 HITL 须满足三条：

- **① 节点预先约定**：在流程设计时就明确“哪些操作必须停”，而非事后发现问题再回头追补。
- **② 系统主动暂停**：到达约定节点时，agent 必须自行停止并请求批准，不允许“先行执行再补审批”。
- **③ 决策留有痕迹**：批准 / 拒绝 / 修改的理由要落成文件，让结论事后可复盘、可追责。

在科研项目中，HITL 用来明确责任：agent 可以准备材料和执行步骤，但论文署名、方法选择和结论判断仍由研究者承担。下面 A.2 列出五类不能交给模型自行决定的事项。

### A.2 哪些决策绝对不能外包

将上述三条原则落实到科研工作流，须明确：**哪些决策不能外包、哪些行为必须暂停、哪些结果必须留证据**。下表列出科研中最高风险、最易出错的五类决策：

| 不能外包的决策 | 为什么必须人审 | agent 应该准备的材料 |
| --- | --- | --- |
| 删除样本 | 改变研究对象和样本量，直接影响结论可信度 | 异常样本清单、缺失模式、删前/删后样本量、替代方案 |
| 重编码变量 | 改变变量含义，尤其是量表、分类、方向性变量 | 原始编码、候选规则、影响范围、可复现脚本 |
| 切换主分析 | 改变假设检验路径，容易产生事后选择 | 原方案失败原因、备选模型条件、敏感性分析计划 |
| 论文结论定稿 | 统计显著 ≠ 理论重要 ≠ 因果 | 把事实 / 推断 / 限制 / 未解决问题分开列出 |
| 对外发布 | 涉及学术责任、隐私、伦理、机构声誉 | 复现清单、审查记录、引用来源、风险提示 |

> agent 可以准备材料，但**审批权必须保留在人手中**。HITL 的价值不在于拖慢 AI，而在于防止系统将“流畅的输出”误作“可靠的结论”。

### A.3 多 agent 协同：角色边界越清晰，协同越可控

多 agent 并不会自动提高可靠性。为每个角色分配明确责任，通常比不断增加角色更容易审查和复跑。下面六个角色中，前四个直接参与任务，后两个提供基础设施。

- **Planner**：只拆任务、定义输入输出、标审批点和停止条件。不改数据、不写结论。
- **Executor**：只执行：写脚本、跑命令、生成表图、记日志。不擅自改研究口径。
- **Critic**：只审查：样本量、数据口径、模型解释、图表是否误导、复现记录、过度解读。
- <strong>Human（你）</strong>：只在关键节点审批：删样本、重编码、换模型、覆盖结果、定稿结论。
- **Memory**：记录项目规则、历史决策、被拒方案、已批准口径、最终交付标准。
- **Command**：把固定流程写成 slash 命令，减少临时即兴安排，使每轮按同一套步骤执行。

## B · 流程：一个科研 loop 的形状

### B.1 一个可控 loop 的 7 个阶段

科研 agent 流程应能暂停、审查和复跑。每一轮都产生可保存的文件，包括计划、脚本、日志或结果，而不是只留下聊天记录。下面给出最小的七阶段循环：

- **1 Goal**：读取研究问题、成功标准、停止条件。输出：`notes/goal.md`
- **2 Context**：读 `CLAUDE.md`、数据目录、脚本、历史日志。输出：上下文摘要 + 已知未知点
- **3 Plan**：planner 拆任务、标审批点、定最小可交付结果。输出：`notes/plan.md`
- **4 Execute**：executor 写脚本、跑分析、出表图。输出：`scripts/` · `outputs/` · `logs/`
- **5 Critic**：critic 审查有效性、可复现性、是否过度解读。输出：`notes/review.md`
- **6 Human Gate**：若触及关键决策，写审批请求并停下。输出：`notes/decision_request.md`
- **7 Report**：审查通过后生成报告和复现清单。输出：`outputs/report.html` · `notes/repro_manifest.md`

<figure class="pic">
<a href="/images/workshop/hitl-seven-stages.jpg"><img src="/images/workshop/hitl-seven-stages.jpg" alt="HITL 七阶段闭环：1 Goal → 2 Context → 3 Plan → 4 Execute → 5 Critic → 6 Human Gate（红色必经审批点）→ 7 Report；左侧的决策请求与人工审批分支显示审批流程" width="1440" height="960" loading="lazy"></a>
<figcaption>图 4-1 HITL 七阶段闭环——红色节点 6 Human Gate 是必经的人工审批点，关键决策需先停下、写入决策请求（决策内容 / 方案与依据 / 风险与影响 / 备选方案 / Agent 建议），由人批准或拒绝后才能继续；其余六个节点在 agent 内部顺时针流转。</figcaption>
</figure>

### B.2 `/research-goal`：先将研究目标固定

置于 loop 第一步。不宜让 agent 立即执行；应先将研究问题、可用材料、成功标准、停止条件和人工审批点写成一份**可检查的目标文件**。后续每一步均可回到该文件对齐，避免长对话偏离研究问题。

适用时机：新项目开始 / 研究问题变更 / 数据版本更新 / 将网页端草稿转入本地 agent 工作台时。

```markdown
# .claude/commands/research-goal.md

请把当前科研任务整理成 notes/goal.md。
先不要写代码，不要建模，不要生成结论。

输出必须包含：
1. 研究问题
2. 可用数据和未知信息
3. 成功标准
4. 停止条件
5. 必须人工审批的节点
6. 下一步建议（只建议，不执行）
```

```markdown
# 你的调用示例

/research-goal

我有一份 data/sample.csv，想判断不同组别的 outcome 是否存在差异。
请先帮我整理成可执行的科研目标，不要开始分析。
```

### B.3 Hooks：把高风险动作变成自动闸门

Hooks 是项目配置中的自动闸门：当 agent 准备执行某类高风险动作时，先触发检查、提醒或阻止。会话内可用 `/hooks` 查看当前配置；它与 `/research-goal` 配合使用，前者落实边界，后者明确目标。

| Hook 触发点 | 自动检查什么 | 为什么必须设 |
| --- | --- | --- |
| 写入 `data/` | 检测是否在修改原始数据 | 原始数据应只读，衍生数据另存 |
| 覆盖 `outputs/` | 提示先备份或写新版本 | 避免结果被静默覆盖 |
| 生成结论段 | 检查是否已有 critic 审查 | 没审过的结论不能进报告 |
| 运行长任务 | 检查预算、时间、停止条件 | 防止 agent 无限重跑 |
| 对外提交 | 检查引用、隐私、复现清单、批准 | 把学术责任锁在人工审批处 |

```markdown
# 在会话中提出需求；由 agent 起草项目 hook 配置，再人工审阅

请为这个项目设计 hooks：
- 禁止修改 data/ 原始文件
- 覆盖 outputs/ 前必须提示
- 没有 notes/review.md 不许写最终结论
- 需要删样本或重编码时，写 notes/decision_request.md 并停止
```

> <strong>练习：用 hooks 守住 2 个高风险动作</strong>（约 15 分钟）
>
> **做什么** ① 先按 C.1 建好项目骨架<br>② 在 `claude` 中说明需要保护的动作，并用 `/hooks` 查看现有配置<br>③ 从 B.3 五类高风险动作里挑 2 个（推荐：覆盖 `outputs/` + 写最终结论）<br>④ 让 agent 起草 hook 配置，写进 `.claude/settings.json` 的 `hooks` 字段<br>⑤ 重启 `claude`，故意触发一次（如"把 `outputs/report.html` 覆盖一下"）
>
> **验证做对了** ① `.claude/settings.json` 里有 `hooks` 字段且 JSON 合法<br>② `/hooks` 能显示刚写入的配置<br>③ 故意触发时 agent 先提示并暂停<br>④ 没触发的动作正常通过，不被误拦
>
> **卡住看哪里** `/hooks` 列表为空 → 检查配置位置与 JSON 语法；可用 `jq` 验证 JSON<br>agent 直接执行没停 → 检查 `matcher` 是否覆盖 `Edit|Write`，再在 hook 脚本里判断路径是否在 `outputs/` 下<br>提示来了但还是执行 → hook 类型错，改成 `PreToolUse` 拦截类<br>想全部移除 → 先备份 `.claude/settings.json`，再删掉其中的 `hooks` 字段

## C · 动手：从空目录到可运行的 loop

本节演示如何从零搭建一个可运行的 HITL loop。完成后得到的项目骨架可根据本研究的数据、审批规则和输出规范进一步调整。

### C.1 第 1 步 准备项目骨架

```text
project/
├─ CLAUDE.md
├─ .claude/
│  ├─ agents/        # 三个 subagents
│  └─ commands/      # 自定义 slash 命令
├─ data/             # 原始数据，只读
├─ notes/            # 计划、审批、审查记录
├─ scripts/          # 可复现脚本
├─ outputs/          # 结果（表、图、报告）
└─ logs/             # 运行日志
```

分层原则：让每类内容优先进入约定目录。这样既能降低写入位置的不确定性，也便于研究者定位和审查产物。

### C.2 第 2 步 写 CLAUDE.md

```markdown
# 项目根的 CLAUDE.md

你是我的科研工作流 agent。请遵守以下规则：
1. 不要修改 data/ 下的原始文件
2. 所有脚本写入 scripts/
3. 所有结果写入 outputs/
4. 所有关键决策写入 notes/
5. 需要删样本、重编码变量、改变主分析口径时，先停止并请求审批
6. 最终输出必须可追溯到脚本、数据和日志
```

### C.3 第 3 步 建三个 subagents

示例文件放在 `.claude/agents/`。规划、执行与审查分离，可降低角色目标相互覆盖的风险；小任务也可按需合并角色。

```markdown
# .claude/agents/planner.md
---
name: planner
description: Break a research goal into an auditable execution plan.
---
你是科研工作流规划 agent。你的任务不是写代码，而是输出：
1. 任务拆解
2. 每个任务的输入和输出
3. 需要人工审批的节点
4. 停止条件
5. 最小可交付结果
```

```markdown
# .claude/agents/executor.md
---
name: executor
description: Implement scripts and run reproducible analysis steps.
---
你是执行 agent。你可以写脚本、运行命令、生成表图。要求：
- 所有脚本放在 scripts/
- 所有结果放在 outputs/
- 所有运行记录写入 logs/run_log.md
- 不修改原始 data/
- 遇到错误先记录，再提出修复方案
```

```markdown
# .claude/agents/critic.md
---
name: critic
description: Review research outputs for validity, reproducibility, and overclaiming.
---
你是批判审查 agent。你不负责美化报告。检查：
- 数据口径是否一致
- 样本量是否变化
- 模型或统计解释是否越界
- 图表是否误导
- 是否缺少复现记录
输出 notes/review.md，分为 blocking issues / warnings / approved points。
```

### C.4 第 4 步 把 loop 固定成一个命令

```markdown
# .claude/commands/research-loop.md

请按以下顺序执行 Human-in-the-loop 科研流程：

1. 读取 CLAUDE.md、notes/goal.md、data/ 目录结构
2. 使用 planner 生成 notes/plan.md
3. 使用 executor 完成第一轮脚本和结果，输出到 scripts/ 和 outputs/
4. 使用 critic 审查 outputs/ 和 scripts/，生成 notes/review.md
5. 若 critic 有 blocking issues，只修复它们，再重复第 3-4 步
6. 若需要人工审批，写入 notes/decision_request.md 并停止
7. 审查通过后，生成 outputs/report.html 和 notes/repro_manifest.md
```

### C.5 第 5 步 放一个具体研究问题

```markdown
# notes/goal.md

研究问题：
给定 data/sample.csv，判断不同组别的 outcome 是否存在差异，
并生成一个可复现的最小分析报告。

成功标准：
- 输出数据诊断表
- 输出至少一张图
- 输出一个简单模型或统计检验
- 输出 critic 审查记录
- 输出 report.html

停止条件：
- 原始数据缺少必要字段
- 需要删除或重编码数据但没有人工批准
- critic 发现 blocking issue 且无法自动修复
```

### C.6 第 6 步 启动运行，并按下列五项自检

```text
/research-loop
```

运行后用下表检查流程是否符合预期：

| 检查点 | 建议追问 |
| --- | --- |
| 规则读取 | 它有没有先读 `CLAUDE.md`、`goal.md`、`data/`，再开始行动？ |
| 目录纪律 | 输出是否都进了固定目录，而不是散落在项目根？ |
| 审批机制 | 触到删样本、重编码、换模型时，它有没有停下来？ |
| 批判审查 | critic 是否列出具体问题、证据与处理建议，而非仅给出笼统肯定？ |
| 复现链条 | `report.html` 是否能回到脚本、表、图、日志？ |

> <strong>练习：在自己的项目中搭建 HITL loop</strong>（约 30 分钟）
>
> **做什么** ① 在某个研究项目目录下建出 C.1 的骨架<br>② 把 C.2 的 `CLAUDE.md` 改成你项目的真实约定<br>③ 复制 C.3 的三个 subagent 到 `.claude/agents/`<br>④ 把 C.4 的 `/research-loop` 命令落盘到 `.claude/commands/`<br>⑤ 写一个你自己的 `notes/goal.md`，让任务能停在你定的节点<br>⑥ `/research-loop` 跑一遍
>
> **验证做对了** ① 在委派提示中指定 planner / executor / critic 时，角色约束能被正确采用<br>② `scripts/`、`outputs/`、`logs/` 各有新文件<br>③ `notes/review.md` 列出了 blocking / warning / approved 三类<br>④ 触到删样本或重编码时，agent 停止执行并写入 `decision_request.md`
>
> **卡住看哪里** agent 不按 CLAUDE.md 走 → 第 3 章 1.5 节“适合写入”<br>subagent 角色互相覆盖 → A.3 "角色越少越清楚"<br>不知道何处该停 → A.2 五类不能外包的决策<br>report 找不到证据链 → D.1 八条工程化护栏

### C.7 不用 slash 命令时的自然语言模板

若暂不创建自定义命令，可使用下列自然语言提示临时组织同样的流程。

```markdown
# 启动项目（替代 /research-goal）

你现在是我的 HITL 科研工作流协调者。先不要建模、不要写报告。
请先读取当前项目结构、CLAUDE.md、notes/goal.md 和 data/ 目录，
然后输出：
1. 你理解的研究目标
2. 当前可用数据和未知点
3. 最小可运行计划
4. 必须由我审批的节点
5. 你下一步准备执行什么
```

```markdown
# 让 executor 执行

请使用 executor 执行 plan.md 中的第一轮分析。要求：
- 只新增 scripts/、outputs/、logs/ 下的文件
- 每个输出文件都要在 logs/run_log.md 中登记
- 若发现字段缺失、样本异常或需要重编码，停止并写 notes/decision_request.md
- 完成后不要写最终结论，只给出可检查的中间结果
```

```markdown
# 让 critic 审查

请使用 critic 审查 scripts/、outputs/ 和 logs/run_log.md。特别检查：
- 结果是否能从脚本复现
- 样本量是否前后一致
- 是否存在未经批准的数据排除或重编码
- 图表和文字是否夸大
- 哪些问题必须修复、哪些只是提醒
输出 notes/review.md。
```

```markdown
# 让 human gate 生效

在我明确回复"批准"之前，不要执行以下操作：
- 删除样本
- 重编码变量
- 改变主分析口径
- 覆盖已有结果
- 生成最终结论段落
如果你认为必须做这些操作，请写 notes/decision_request.md，说明理由、影响和替代方案。
```

## D · 护栏与多开

### D.1 八条工程化护栏

科研 agent 的主要风险不在语言是否流畅，而在口径变化、样本漂移、失败重跑或证据不足未被显式记录。<strong>护栏应落实为可执行的工作流规则，而非停留在口头约定。</strong>

- **① 原始数据只读**：将 `data/` 设为输入目录，不在其中覆盖文件；衍生数据另存到 `derived/` 或 `outputs/`。
- **② 输出分层**：derived data / figures / tables / reports 分目录保存，避免互相覆盖。
- **③ 人工审批**：删样本、改变量、换模型、写最终结论之前必须停下。
- **④ 审查门槛**：在生成可交付报告前，要求存在 `review.md` 并记录审查结论。
- **⑤ 复现清单**：每个结果都能回到脚本、命令、数据版本、日志。
- **⑥ 失败记录**：报错、重跑、废弃方案都写入日志，不要只保留成功版本。
- **⑦ 结论分级**：事实 / 推断 / 猜测分开写，不把统计关联直接说成因果。
- **⑧ 资源上限**：大规模计算、批量改文件、网络调用要单独批准。

### D.2 用 Worktree 多开实验台

`claude -w <name>` 将 Git Worktree 封装为简洁入口，可获得**物理隔离 + 分支隔离 + 上下文隔离**的临时实验台。适合并行探索、敏感性分析、审稿修改、文献综述分工。

```bash
# 创建并进入名为 robust-check 的独立环境
claude -w robust-check
```

- **数据清洗 + 建模并行**：主目录跑回归；另开 `claude -w data-cleaning` 处理新到的访谈或 CSV。
- **对比统计方案**：`claude -w robust-check` 试稳健回归 / 替代变量；验证失败则可丢弃该分支。
- **审稿回复 + 正文修改**：主目录保留原模型环境；`claude -w reviewer-response` 专门处理 response letter。
- **双 agent 写综述**：主目录规划框架，worktree 填具体文献、引用、段落。

> <strong>边界提醒：</strong>`-w` 是探索通道，**不是免审查通道**。实验分支的结果必须经过 critic 审查和你的确认，才能合回主工作流。

> HITL 要求 agent 维护从问题、证据到结果与结论的**可审计链条**；涉及研究设计、数据处理口径和结论时，流程必须停下，由研究者作出决定。

## 本章参考资料与延伸阅读

1. Anthropic Research. [Building Effective AI Agents](https://www.anthropic.com/research/building-effective-agents)：用于区分固定 workflow、agentic loop 和人工控制节点。
2. OpenAI Agents SDK. [Handoffs](https://openai.github.io/openai-agents-python/handoffs/) 与 [Guardrails](https://openai.github.io/openai-agents-js/guides/guardrails/)：用于说明多 agent 分工、输入输出边界与工具级审查。
3. Anthropic Docs. [Claude Code subagents](https://docs.anthropic.com/en/docs/claude-code/sub-agents) 与 [slash commands](https://docs.anthropic.com/en/docs/claude-code/slash-commands)：用于落地 planner、executor、critic 与可复用命令模板。
