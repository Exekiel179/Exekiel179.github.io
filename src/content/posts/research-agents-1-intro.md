---
title: 科研智能体教程 1：智能体是什么
date: 2026-09-11
updated: 2026-12-28
tags: [智能体, 科研]
summary: 先看 AI 走到了哪个阶段，再弄清智能体和网页聊天差在哪，最后划出科研里能交给它和必须自己把关的事。
series: 科研智能体教程
---

这套教程由我的工作坊讲义整理而成，共 6 章，按顺序读最省事。

本章先定位 AI 所处阶段与智能体机制，再说明为何以 Claude Code 为主线范例；最后回到科研使用边界、注意事项与操作逻辑。

<strong>我们究竟在谈什么样的“智能体”？</strong>

- <strong>走到哪一步了？</strong>从规则系统到工具增强的工作台，本教程落在哪一阶段。
- <strong>Agent 是什么？</strong>与网页端差在哪：六项工作台能力与闭环机制。
- <strong>为何选 Claude Code？</strong>当前科研工作台主线中，它是最完整、最适合作为范例的选择。
- <strong>科研怎么用？</strong>能做什么、必须人审什么，以及注意事项与使用逻辑。

## 1. 人工智能发展的几阶段

为避免把当前产品误当成智能体的唯一形态，先按**能力形态**梳理演进（年代仅供参照）：

<figure class="pic">
<a href="/images/workshop/diagram-ch01-ai-stages.svg"><img src="/images/workshop/diagram-ch01-ai-stages.svg" alt="人工智能五个能力阶段：符号系统、统计学习、深度学习、大语言模型、工具智能体" width="980" height="320" loading="lazy"></a>
<figcaption>图 1-0 五个能力形态阶段。本教程讲的是第⑤阶段：Model + Harness。</figcaption>
</figure>

| 阶段 | 核心思路 | 科研中的典型印象 | 局限 |
| --- | --- | --- | --- |
| ① 符号与专家系统 | 规则、知识库、逻辑推理 | 诊断树、专家问卷逻辑 | 知识获取昂贵，难泛化 |
| ② 统计机器学习 | 从数据估计参数与决策边界 | 分类、回归、聚类、量表预测 | 特征工程重，跨任务迁移弱 |
| ③ 深度学习与表征学习 | 端到端学习高维表征 | 影像、语音、文本表征 | 数据与算力门槛高，解释困难 |
| ④ 大语言模型（LLM） | 大规模预训练 + 指令跟随 | 写作、摘要、代码草稿、文献对话 | 易幻觉；默认不能可靠执行外部动作 |
| ⑤ 工具增强与智能体 | LLM + 工具调用 + 状态与权限 | 读项目、跑脚本、接统计/脑电软件、留审计痕迹 | 权限、成本、失败恢复与责任归属需工程化 |

本教程所谈智能体属于第⑤阶段：<strong>模型负责理解与规划，外部软件与文件系统负责执行，研究者保留关键判断与署名责任。</strong>

## 2. 什么是智能体

<strong>智能体（Agent）是能感知环境、选择下一步并采取行动的系统。</strong>在科研工作台里，“环境”是项目目录、数据字典、终端与外部工具；“行动”是读取、运行、修改或提交待审材料。它与普通聊天的差别不在措辞更像人，而在<strong>行动后会读取结果，再决定继续、修正或请示。</strong>

<figure class="fig flow">
<div><b>环境</b><small>智能体能接触到的东西</small><ul><li>项目目录、数据字典</li><li>终端和外部工具</li></ul></div>
<span>感知</span>
<div><b>大脑</b><small>模型，加上记忆和知识</small><ul><li>读懂现状</li><li>决定下一步</li></ul></div>
<span>行动</span>
<div><b>结果</b><small>写回环境，再读一遍</small><ul><li>运行脚本、修改文件</li><li>继续、修正或请示</li></ul></div>
<figcaption>图 1-1 智能体的基本闭环：读取环境 → 判断 → 行动 → 结果回写。</figcaption>
</figure>

### 2.1 从聊天到工作台

工具形态的变化，实质是模型被允许深入执行过程的程度；本教程采用**项目级／工作台语义**：

| 形态 | 交互方式 | 代表 | 极限 |
| --- | --- | --- | --- |
| 代码补全 | 光标处续写 | GitHub Copilot | 补完当前函数 |
| 对话助手 | 聊天框问答 | 网页端 ChatGPT / Claude / Gemini | 给建议，由人去执行 |
| Agent 工作台 | 常驻终端 / IDE：读项目、跑命令、改文件 | Claude Code、Codex CLI、Gemini CLI | 在人审门禁内产出可复现材料 |

### 2.2 网页端 vs 工作台：多出来的六项能力

网页端适合讨论思路、解释概念和改写文字。科研项目则需要处理具体目录、历史脚本、数据版本和写入限制。Agent 工作台不是“更聪明的网页端”，而是把下列约束与操作放进同一个可记录环境——缺一项，就容易退化回纯对话：

- **① 上下文管理**：不只读当前一句指令，还主动加载项目目录、数据字典、脚本、日志、历史报告与约定文件。
- **② 工具调用**：能真正运行命令、读写文件、跑 Python／统计软件、调外部 API，把“建议”变成“文件和结果”。
- **③ Skill 复用**：把重复流程沉淀成可调用的能力包，下次同类任务不必从头解释。
- **④ 反馈闭环**：能读自己刚才的运行结果，再决定修代码、补数据、请求审批，或进入下一步。
- **⑤ 角色分工**：可把 Planner、Executor、Critic 分开，避免一个窗口同时承担拆任务、做事和挑错。
- **⑥ 审计链**：命令、脚本、输出、失败、审批、报告全部落成项目文件，可复现也可追责。

> <strong>选择标准：</strong>只讨论问题时，网页端已经足够；任务涉及跨文件、跨工具、多轮执行或需要保留证据时，再使用 agent 工作台。

## 3. 基本原理与教学范例

理解“是什么”之后，需要看清它**如何一轮轮运转**，以及本教程为何以 Claude Code 为主线。

### 3.1 Agent Loop 与四层上下文

当代编程与科研智能体普遍共享 Observe → Reason → Act → Reflect 循环；科研场景还须在高风险动作前插入**人工门禁**。

<figure class="pic">
<a href="/images/workshop/diagram-ch01-agent-loop.svg"><img src="/images/workshop/diagram-ch01-agent-loop.svg" alt="Agent Loop：Observe、Reason、Act、Reflect，并插入 Human Gate" width="980" height="560" loading="lazy"></a>
<figcaption>图 1-2 Agent Loop 四步闭环；高风险动作前人审。</figcaption>
</figure>

<strong>Observe。</strong>读取指令、项目文件、规则与上一轮工具输出。

<strong>Reason。</strong>判断下一步：读什么、跑什么、是否请示。

<strong>Act。</strong>调用工具（读文件、执行命令、请求 MCP 等）。

<strong>Reflect。</strong>把结果写回上下文，决定继续、交付或暂停。

模型每一轮只能依据进入**上下文窗口**的信息。按生命周期可分成四层——系统层（规则）、对话层（多轮消息）、任务层（目标与中间产物）、知识／工具层（外部返回）。**上下文越多 ≠ 越可靠**；陈旧信息堆积会造成上下文腐烂（context rot）。因此需要工程化管理：哪些常驻、哪些按需加载、哪些用完即清——这正是后续 `CLAUDE.md`、skills、`/compact` 要解决的问题。

### 3.2 延伸阅读：用 Info Lens 观察上下文归因

想把“上下文到底影响了模型哪一句输出”看得更直观，可以打开 [Info Lens](https://dqy08-infolens.hf.space/client/index.html)。它是一个交互式工具箱，包含：

- **LLM Causal Flow**：观察信息如何在生成过程中流动。
- **Info Highlight**：高亮对当前输出贡献较大的上下文片段。
- **Context Attribution**：把回答归因回具体上下文段落，帮助理解“模型在看哪里”。
- **Raw Chat**：对照原始对话，验证归因解释是否与直觉一致。

> <strong>可以这样试：</strong>用同一段提示分别改变上下文长度或插入干扰句，观察归因高亮如何变化——用来巩固“上下文工程”概念，不替代后文的项目文件管理练习。

### 3.3 Harness：模型之外的运行支架

<figure class="pic">
<a href="/images/workshop/agent-model-harness.jpg"><img src="/images/workshop/agent-model-harness.jpg" alt="Agent = Model + Harness" width="1440" height="960" loading="lazy"></a>
<figcaption>图 1-3 Agent = Model + Harness。大脑负责理解与生成；支架提供工具、记忆、权限与反馈。</figcaption>
</figure>

模型负责理解与生成；<strong>harness（运行支架）</strong>负责接入上下文、工具、权限、记忆与反馈。约束不是削弱能力，而是划清边界：可读目录、输出格式、高风险审批点写清后，越权与“高置信度错误”通常更少。

> <strong>概念区分：</strong>Claude 是模型；**Claude Code 是 harness**。同理还有 GPT + Codex CLI、Gemini + Gemini CLI——模型不等于工作台。

### 3.4 为何以 Claude Code 为例：它就是目前最好的选择

本教程以 **Claude Code** 作为主线范例，态度很明确：在当前可公开使用、可进科研项目目录的 agent 工作台里，**它就是最好的教学与实践选择**。理由不是品牌偏好，而是能力完整度：

| 维度 | Claude Code 为何领先 |
| --- | --- |
| **项目控制面最成熟** | `CLAUDE.md`、skills、hooks、settings 把规则写进仓库，而不是只留在聊天里。 |
| **工具与扩展最齐** | Slash、MCP、plan 模式、worktree／并行任务覆盖“先计划—再执行—可回退”。 |
| **与科研软件衔接最顺** | 同一工作台可接 MNE-MCP 等真实分析工具，数字来自运行结果而非口头编造。 |
| **与后文衔接最好** | 第 2–3 章打底、第 4 章 HITL、第 5 章 PsyClaw 都建立在同一套工作台思维上。 |

> <strong>建议：</strong>其他 CLI（Codex、Gemini CLI、OpenCode）可以对照观察，但**本教程默认路径就是 Claude Code**。先把它用深，再谈替换。

## 4. AI 辅助科研：边界、注意事项与使用逻辑

机制与范例清楚之后，回到研究者每天真正要用的问题：AI 适合降低哪些成本，又绝不能替代什么。宜把 AI 当作高能力研究助理（RA），研究者仍是课题负责人（PI）。

### 4.1 能做什么、不能做什么

<strong>问题澄清。</strong>把模糊兴趣写成可操作问题、变量与可检验主张，并标出混淆与过度声称风险。

<strong>文献与证据整理。</strong>扩展检索式、结构化摘录；关键原句仍须对照 DOI／全文核对。

<strong>数据与分析操作。</strong>变量字典、缺失诊断、脚本复跑、表图导出；删样本与主方法选择须审批。

<strong>写作与核验。</strong>提纲、润色、表文与引文核对；事实与作者责任不可外包。

- **适合委派**：重复劳动、格式转换、候选方案、日志登记、在副本上试跑脚本。
- **必须人审**：伦理与隐私、构念与测量、识别策略、因果表述、结论外推、署名与披露。

### 4.2 基本注意事项

<strong>① 流畅 ≠ 可信。</strong>关键数字、引用与结论须回到原始材料核对。

<strong>② 原始数据默认只读。</strong>清洗与试跑优先在副本；删样本、重编码、改主口径先审批。

<strong>③ 产物落盘，不依赖聊天。</strong>计划、脚本、表图、审批与运行日志写入项目文件。

<strong>④ 隐私与合规优先。</strong>可识别信息、未脱敏材料与密钥不宜默认进云端模型。

<strong>⑤ 披露与署名不可外包。</strong>按单位／期刊要求披露 AI 使用；责任仍在作者。

### 4.3 推荐使用逻辑

每一次委派尽量走同一条短链，避免“一句话让模型做完全程”：

使用逻辑 **目标 → 边界 → 计划 → 执行 → 核验 → 归档**

- **目标**：一句话说清“完成时必须留下什么”。
- **边界**：可读目录、禁止动作、是否可联网／改代码／动数据。
- **计划**：复杂任务先成文方案，标出人审点再动手。
- **执行**：在边界内调用工具；偏离则停下，不连续打补丁。
- **核验**：对照脚本、输入版本、表图与 diff。
- **归档**：把可复跑材料与审批痕迹留下，便于接手。

> <strong>记住一句：</strong>先问“证据落在哪个文件”，再问“模型说了什么”。后续的 `CLAUDE.md`、slash、`/plan`、skills 与 HITL，都是把这条逻辑写成可复用配置。

> <strong>练习：用四句话描述你自己的研究任务边界</strong>（约 8 分钟）
>
> **做什么** 选一个真实小任务（如“整理变量字典”或“复跑描述统计”），写下：①目标；②允许读取的目录；③禁止动作；④完成时必须留下的证据文件。
>
> **验证做对了** ① 目标可用一句话检验是否完成<br>② 至少写出一条禁止项（如“不得改 raw 数据”）<br>③ 证据项是具体路径或文件类型，不是“模型说完成了”
>
> **卡住看哪里** 写太抽象 → 回看第 4 节边界与使用逻辑<br>不知道证据是什么 → 回看第 2.2 节“审计链”与第 3.3 节 harness

## 小结

进入配置环节前，宜先把握下列要点

- **阶段**：本教程落在工具增强的工作台，不是网页闲聊。
- **机制**：六项工作台能力 + Agent Loop；高风险处人审；harness 决定可控性。
- **范例**：Claude Code 是当前最好的主线选择；本教程默认用它练深。
- **用法**：目标→边界→计划→执行→核验→归档；流畅不等于可信。

## 本章参考资料与延伸阅读

1. Anthropic Research. [Building Effective AI Agents](https://www.anthropic.com/research/building-effective-agents)：区分 workflow 与 agent，讨论工具使用与人工控制。
2. OpenAI. [Agents SDK guide](https://platform.openai.com/docs/guides/agents-sdk/)：从工具、handoff、trace 与 guardrails 理解 agent 应用。
3. Model Context Protocol. [Introduction](https://modelcontextprotocol.io/introduction)：模型如何通过协议连接外部上下文和工具。
4. Info Lens. [A toolbox for exploring the informational nature of LLMs and language](https://dqy08-infolens.hf.space/client/index.html)：交互式观察上下文归因与信息流动（Causal Flow、Info Highlight、Context Attribution、Raw Chat）。
5. Russell & Norvig. <em>Artificial Intelligence: A Modern Approach</em>：经典 agent 定义（感知—行动）的教科书背景。
