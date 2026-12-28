---
title: 科研智能体教程 6：前沿智能体怎么看
date: 2026-09-11
updated: 2026-12-28
tags: [智能体, 科研]
summary: 桌面智能体、Pi、OpenCode 和 Hermes 各走了什么路线，用权限、证据、人审三个问题来比较。
series: 科研智能体教程
---

本章不聚焦单一产品名称，而考察四条线索：桌面与多端工作台、以 Pi 为代表的轻量可组合 harness、完全由人类工程师维护的 OpenCode，以及以 Hermes 为代表的技能沉淀路径。

<strong>面对快速迭代的新工具，如何建立有原则的观察框架？</strong>

- <strong>桌面智能体带来什么？</strong>从终端到本地文件、浏览器与协作入口的能力扩展，以及权限边界。
- <strong>为何关注 Pi 生态？</strong>最小核心 + 扩展的思路，如何衍生出 oh-my-pi、OpenClaw 等形态。
- <strong>OpenCode 代表什么？</strong>“坚守人性”：模型无关、由人类工程师维护的开源 harness。
- <strong>“自动进化”指什么？</strong>Hermes 如何把经验写成可复用技能，又为何仍需人审。

<figure class="pic">
<a href="/images/workshop/diagram-ch06-frontier.svg"><img src="/images/workshop/diagram-ch06-frontier.svg" alt="四条前沿线索：桌面智能体、Pi系 harness、OpenCode、Hermes 技能沉淀" width="1000" height="400" loading="lazy"></a>
<figcaption>图 6-1 四条观察线索：桌面化、可组合 harness、人类维护的 OpenCode、技能沉淀；统一用权限 / 证据 / 人审三问评估。</figcaption>
</figure>

## 1. 从命令行到桌面智能体

终端智能体（如 Claude Code、Codex CLI）擅长在项目目录内读写文件并执行命令。2025–2026 年的显著趋势，是将同类能力接入**桌面工作台**：本地文件、浏览器、系统通知与多应用协作被纳入同一会话，从而降低上下文搬运成本，同时也扩大了权限与隐私风险。

| 形态 | 代表（示例） | 对科研的意义 | 观察要点 |
| --- | --- | --- | --- |
| 厂商桌面端 | Claude Desktop；ChatGPT 桌面 / Codex 能力入口 | 把对话、文件与部分工具放进日常桌面 | 数据是否离开本机；连接器权限是否分级 |
| 助手型 Bot / 工作台 | Grok 等对话 Bot；豆包等工作台产品 | 降低非程序员使用门槛；偏内容与办公流 | 是否留下可复现脚本与证据，还是只剩聊天 |
| 本地/团队工作台 | WorkBuddy 等面向本地协作的工作台 | 强调本机或团队内的任务编排 | 项目指令、审计日志与审批点是否可见 |

> <strong>原则：</strong>会话可跨端续接，并不意味着原始数据与授权可默认随之迁移。新增连接器前应先分级：只读检索、项目写入、外发消息、公开发布——风险越高，越须显式批准，并优先使用脱敏副本。

## 2. 简洁高效：Pi 及其衍生智能体

[Pi](https://pi.dev/) 代表一种工程取向：**先保留精简的终端核心**，再通过扩展、skills 与提示模板加入能力。对科研团队而言，这意味着可将“数据只读、输出目录、验收规则”实现为少量可审查扩展，而非一次性引入难以审计的庞大黑箱。

| 项目 | 取向 | 值得重点观察的证据 | 使用边界 |
| --- | --- | --- | --- |
| **Pi** | 最小核心；按需加载扩展与 skills | 最少配置下完成任务需要哪些文件与扩展；最终留下哪些可检查产物 | 适合把研究规范做成可审查扩展；先在脱敏副本验证读写范围 |
| <strong>[oh-my-pi](https://github.com/can1357/oh-my-pi)</strong> | 在 Pi 思路上增强集成开发体验（定位、编辑、多 Provider 等） | 是否改对文件、diff 是否符合任务、复跑/测试是否通过 | 功能面更广则审查面更大；第三方 Provider 与自动写入先限测试项目 |
| **OpenClaw** | 以 Pi SDK 内嵌 agent，接到消息网关与多渠道（而非简单子进程包装） | 会话存储位置、工具策略过滤、渠道侧权限如何配置 | 适合观察“同一内核如何被嵌入不同宿主”；接入聊天渠道前必须隔离研究数据 |

本教程第 5 章的 PsyClaw，也复用官方 Pi 的 session / model / skill / extension 运行时，并在其上叠加社会科学研究门禁——这是“轻量内核 + 领域 harness”的同一家族思路。

- **先固定最小边界**：数据只读、输出目录、验收规则写清后，再加 skill / MCP。
- **执行证据优先于口头完成**：命令输出、diff、脚本与结果路径，比“已经完成”更有价值。
- **把运行方式纳入评估**：比较的不只是模型答案，还有流程是否更稳、更省、更可审计。

## 3. 坚守人性？完全由人类工程师维护的 agent——OpenCode

当越来越多工作台把“自动进化”“自我改写提示”当作卖点时，仍有一条对照轴线值得保留：**harness 本身由人类工程师显式设计与维护**，模型只在约定边界内执行。[OpenCode](https://opencode.ai/) 是这一取向的代表之一——它是<strong>模型无关（model-agnostic）</strong>的开源 CLI Agent：不绑定单一厂商，原生支持 Anthropic、OpenAI、DeepSeek、智谱 GLM、通义 Qwen、Ollama 等多种 Provider。对国内用户，通常无需 Anthropic OAuth 或强依赖外网，配置 API key 即可作为 Claude Code 的补充或备选。

- **官方文档**：[opencode.ai/docs](https://opencode.ai/docs)
- **npm 包页**：[opencode-ai](https://www.npmjs.com/package/opencode-ai)

为何叫“坚守人性” **对照自动沉淀技能的系统**

- **配置可读可审**：`opencode.json` 由人编写与进仓；Provider、模型与权限边界可见，而非黑箱自改。
- **模型可替换**：换 DeepSeek / Qwen / 本地 Ollama 只改配置键，不被迫绑定某一闭源工作台。
- **责任仍在人**：开源不等于免审：仍须核对读写范围、密钥管理与对原始数据的触达。

```bash
npm install -g opencode-ai@latest
opencode --version
```

验证：`opencode --version` 返回版本号即安装成功。

<strong>基础配置：</strong>在项目根新建 `opencode.json`（或全局 `~/.config/opencode/opencode.json`）。Provider 放在 `provider` 对象下，`apiKey` 与 `baseURL` 放进 `options`，再用 `model` 以 `"提供商/模型"` 选定当前模型。以 DeepSeek 为例：

```json
{
  "$schema": "https://opencode.ai/config.json",
  "provider": {
    "deepseek": {
      "options": {
        "apiKey": "sk-xxxxxxxx",
        "baseURL": "https://api.deepseek.com"
      }
    }
  },
  "model": "deepseek/deepseek-chat"
}
```

换其他 Provider 只改对应键名与 `model`：Qwen 写 `"model": "qwen/qwen3-coder"`，Ollama 写 `"model": "ollama/qwen3:14b"`。`apiKey` 也支持 `"{env:DEEPSEEK_API_KEY}"` 从环境变量读取，避免明文入库。各家 provider 键名与端点以 [opencode.ai/docs/config](https://opencode.ai/docs/config) 为准。

<strong>关闭自动更新（可选）：</strong>在 `opencode.json` 加 `"autoupdate": false`（或 `"notify"` 仅提示）；亦可用环境变量 `OPENCODE_DISABLE_AUTOUPDATE=1`。经 Homebrew 等包管理器安装时，内置更新项可能无效，改用包管理器升级。

> <strong>为什么放在这里：</strong>OpenCode 放入第 6 章，是为了对照“自动进化”叙事——不是否定技能沉淀，而是提醒：**可审计的人类维护配置**仍是科研工作台的一条稳健路线。日常主线仍以 Claude Code + PsyClaw 为主；OpenCode 作模型无关备胎与教学对照。

## 4. 自动进化：Hermes

[Hermes Agent](https://hermes-agent.nousresearch.com/docs/)（Nous Research）把重点放在**跨会话记忆与技能沉淀**：完成复杂任务后，把可复用步骤写成 skill；在后续使用中继续改进这些 skill，并用检索回忆相关历史。它强调随使用积累而更贴合既有工作方式，而非每次从零提示。

须澄清的概念 <strong>“自我进化”通常不是改模型权重</strong>

- **沉淀的是文本与流程**：技能文件、提示与工具描述等可版本化产物；配套演化流水线也常优化这些字符串，而非本地微调权重。
- **仍需评价与人审**：自动写入的 skill 可能过拟合某次偶然成功，或带入不安全默认；科研场景应审查后再复用。
- **与 PsyClaw / Claude Code 的关系**：都重视 skills；差别在门禁、证据账本与领域约定。选型取决于任务取向是“通用自治助手”还是“可审计研究工作流”。

> <strong>科研可用结论：</strong>系统可协助沉淀重复流程，但应将“自动生成的 skill”视为待审变更：须检查输入范围、副作用、失败处理及是否泄露敏感路径，再决定是否纳入课题组的默认工具箱。

> <strong>练习：用同一张卡片比较三类前沿形态</strong>（约 15 分钟）
>
> **做什么** 任选：① 一个桌面/Bot 工作台；② Pi / oh-my-pi / OpenClaw 之一；③ OpenCode；④ Hermes 的 skill/memory 机制。各写三行：它如何获得权限、留下什么证据、哪些步骤必须人审。
>
> **验证做对了** ① 至少三类能回答“权限 / 证据 / 人审”<br>② 至少指出一处“演示效果突出但证据不足”的风险<br>③ 能对比 OpenCode（人类维护配置）与 Hermes（技能沉淀）的差异
>
> **卡住看哪里** 产品太多 → 每类只选一个有公开文档的<br>表述过于笼统 → 回到第 1 节表格的“观察要点”<br>分不清 Hermes → 重读第 4 节“不是改权重”<br>分不清 OpenCode → 重读第 3 节“坚守人性”

## 小结

重在把握趋势，而非罗列产品标识

- **桌面化**：能力扩展与权限扩张同步；先分级连接器。
- **Pi 系**：最小核心 + 可审查扩展，是可组合 harness 的清晰样本。
- **OpenCode**：模型无关、人类维护配置的对照轴线；可作备胎而非主线替代。
- **Hermes**：技能与记忆可沉淀，但演化产物仍要当代码审查。

## 本章参考资料与延伸阅读

1. Pi. [pi.dev](https://pi.dev/)；oh-my-pi. [GitHub](https://github.com/can1357/oh-my-pi)。
2. OpenClaw / Pi SDK 集成说明（以各项目当前文档为准）。
3. OpenCode. [opencode.ai/docs](https://opencode.ai/docs)；npm：[opencode-ai](https://www.npmjs.com/package/opencode-ai)。
4. Nous Research. [Hermes Agent Documentation](https://hermes-agent.nousresearch.com/docs/)。
5. Anthropic. Building Effective Agents；MCP 安全与授权相关更新说明。
