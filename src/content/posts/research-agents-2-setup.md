---
title: 科研智能体教程 2：安装和配置环境
date: 2026-09-11
updated: 2026-12-28
tags: [智能体, 科研, Claude Code]
summary: 按 Node.js、Git、npm 镜像、Claude Code、API key 的顺序安装，每装一步就验证一步。
series: 科研智能体教程
---

环境安装宜视为一条可诊断的依赖链：每一步仅新增一项依赖，并立即保留验证结果。完成主线五步后，再按附录处理镜像、计费、模型对照、本地推理与多供应商切换。

<strong>如何稳定建立最小可用的运行环境？</strong>

- <strong>装什么、按什么顺序？</strong>Node → Git →（可选）npm 镜像 → Claude Code → API key 验证。
- <strong>如何确认每一步成功？</strong>每安装一层即运行对应 `--version` 或一次对话。
- <strong>密钥与计费如何处理？</strong>密钥永不进仓库；Coding Plan 与按 token 付费按用量选型。

<figure class="pic">
<a href="/images/workshop/diagram-ch02-install-chain.svg"><img src="/images/workshop/diagram-ch02-install-chain.svg" alt="五步安装验证链：Node、Git、npm镜像、Claude Code、API对话验证" width="980" height="340" loading="lazy"></a>
<figcaption>图 2-1 安装链总览：每一步只新增一个依赖，并立即留下验证结果。</figcaption>
</figure>

## 第 1 步 安装 Node.js

Claude Code 通过 npm / 官方安装器分发，终端里必须有 Node.js 和 npm。建议安装长期支持（LTS）版本。Windows 选用 `.msi`，macOS 选用 `.pkg` 或通过 Homebrew 安装。安装过程可采用默认选项，但<strong>须勾选 “Add to PATH”</strong>。

- **下载地址**：官方：[nodejs.org/en/download](https://nodejs.org/en/download)<br>国内镜像：[npmmirror.com/mirrors/node](https://npmmirror.com/mirrors/node/)
- **macOS Homebrew**：`brew install node`

```bash
node -v
npm -v
```

## 第 2 步 安装 Git

Git 用于版本管理；Windows 上还附带 Git Bash，可减少 PowerShell 与部分脚本的兼容摩擦。macOS 通常已自带；若缺失，运行 `xcode-select --install`。

- **Windows 下载**：官方：[git-scm.com/downloads/win](https://git-scm.com/downloads/win)<br>国内镜像：[npmmirror Git for Windows](https://npmmirror.com/mirrors/git-for-windows/)
- **安装选项**：选择 “Git from the command line and also from 3rd-party software”，其余保持默认。

```bash
git --version
```

## 第 3 步 切换 npm 镜像源（可选）

若访问默认 npm 源延迟较高，可先切换至 npmmirror 后再安装依赖。已具备稳定国际网络或可靠代理的环境可跳过本步。

```bash
npm config set registry https://registry.npmmirror.com
npm config get registry
```

验证：第二行输出含 `npmmirror.com` 即表示切换成功。需要恢复官方源时：

```bash
npm config set registry https://registry.npmjs.org/
```

## 第 4 步 安装 Claude Code

确认前三步通过后再安装。优先使用官方原生安装器或 WinGet；具体版本以官方安装页与 `claude --version` 的当日输出为准，本教程不固定次要版本号。

- **官方文档**：[docs.claude.com/claude-code](https://docs.claude.com/en/docs/claude-code/overview)
- **npm 包页**：[@anthropic-ai/claude-code](https://www.npmjs.com/package/@anthropic-ai/claude-code)

```bash
# Windows PowerShell（官方原生安装器，推荐）
irm https://claude.ai/install.ps1 | iex

# 或使用 WinGet
winget install Anthropic.ClaudeCode

# macOS / Linux：按官方安装页当前命令执行

claude --version
claude
```

验证：`claude --version` 返回版本号；会话内可运行 `/doctor` 诊断 PATH 与配置。原生安装通常支持自动更新；WinGet 安装用 `winget upgrade Anthropic.ClaudeCode`。

## 第 5 步 配置 API key，并通过一次对话验证

Claude Code 需要先完成认证。优先使用 Anthropic 官方路径（Console / Claude App / 机构提供的 Bedrock 或 Vertex）；国内也可用 Anthropic 兼容 API。协议兼容并不意味着模型能力、权限语义与计费规则完全一致。首次验证应限于**只读、低成本且不含敏感数据**的任务。

### 路径 A：Anthropic 账号

已订阅 Pro / Max 或有团队账号、且能正常访问 claude.ai 的用户：运行 `claude` 后按提示完成 OAuth 登录即可。

### 路径 B：第三方 Anthropic 兼容 API（以 DeepSeek 为例）

在服务商控制台创建 API key 后，用环境变量注入（不要写进项目文件）：

```bash
# macOS / Linux / Git Bash
export ANTHROPIC_BASE_URL=https://api.deepseek.com/anthropic
export ANTHROPIC_API_KEY=YOUR_API_KEY
export ANTHROPIC_MODEL=CURRENT_MODEL_ID

# Windows PowerShell
$env:ANTHROPIC_BASE_URL="https://api.deepseek.com/anthropic"
$env:ANTHROPIC_API_KEY="YOUR_API_KEY"
$env:ANTHROPIC_MODEL="CURRENT_MODEL_ID"
```

把 `CURRENT_MODEL_ID` 换成当天从控制台复制的模型 ID。进入 `claude` 后发送一句无敏感内容的测试（例如“用一句话说明当前目录里有哪些可见文件”）；能收到回复即通过。

> <strong>密钥安全：</strong>API key 不进文档、截图、Git、群聊。一旦泄漏，立即在控制台撤销并重新生成。部分服务商要求 `ANTHROPIC_AUTH_TOKEN` 而非 `ANTHROPIC_API_KEY`，以官方文档为准。

<strong>Node.js：</strong>`node -v` / `npm -v` 返回版本号。

<strong>Git：</strong>`git --version` 返回版本号；Windows 能打开 Git Bash。

<strong>Claude Code：</strong>`claude --version` 可用，并能进入交互界面。

<strong>认证：</strong>发出第一条消息并收到模型回复。

> <strong>练习：完成首次验证对话</strong>（约 10 分钟）
>
> **做什么** ① `claude --version`<br>② `claude` 进入会话<br>③ 输入：“请介绍一下你能在这个目录做些什么，不要修改任何文件。”
>
> **验证做对了** ① 返回版本号<br>② 看到交互提示符<br>③ 收到中文回复且未改动文件<br>④ 无 `command not found` / 认证错误
>
> **卡住看哪里** `command not found` → 第 4 步<br>`node -v` 报错 → 第 1 步<br>认证错误 → 第 5 步与附录 A<br>安装超时 → 第 3 步（切镜像）

## 附录 A 常见厂商 API key 的获取与配置（以 DeepSeek 为例）

1. 打开 [platform.deepseek.com](https://platform.deepseek.com/)，完成注册与实名（如平台要求）。
2. 在 API Keys 页面创建密钥，**仅在本地妥善保存**。
3. 查阅当前 Anthropic 兼容端点与模型列表（以控制台当天显示为准）。
4. 按第 5 步路径 B 设置环境变量，完成一次对话验证。

| 服务商 | 控制台 | 常见 ANTHROPIC\_BASE\_URL |
| --- | --- | --- |
| DeepSeek | [platform.deepseek.com](https://platform.deepseek.com/) | `https://api.deepseek.com/anthropic` |
| 智谱 GLM | [open.bigmodel.cn](https://open.bigmodel.cn/) | `https://open.bigmodel.cn/api/anthropic` |
| 通义 Qwen（国内） | [bailian.console.aliyun.com](https://bailian.console.aliyun.com/) | `https://dashscope.aliyuncs.com/apps/anthropic` |

## 附录 B Coding Plan vs. 按 token 付费

| 维度 | 按 token 付费（API） | Coding Plan（包月订阅） |
| --- | --- | --- |
| 计费方式 | 按 input / output token 累计 | 固定月费 + 配额或限速策略 |
| 适用场景 | 用量不稳定、批处理、偶发任务 | 日常长时间、稳定高频使用 |
| 主要风险 | 未设上限时可能超预期消费 | 触及配额后限速、降级或拒绝 |
| 典型代表 | DeepSeek / GLM / Qwen API、Anthropic API | Anthropic Pro/Max、各厂 Coding Plan |

价格与套餐权益变动较快，本教程不固定瞬时报价。使用前应核对官方定价页；项目日志宜记录**模型 ID、日期、用量与预算上限**。

## 附录 C 主流模型性能对照

公开排行榜可用于**缩小候选范围**，但不能替代研究者在自身任务上的实测。建议访问 [Artificial Analysis](https://artificialanalysis.ai/) 查阅质量、速度、价格与能力指数的当日数据，而非将截图固化在文中——榜单更新迅速，静态截图易于过时；演示时应记录访问日期与筛选条件。

> <strong>使用建议：</strong>打开 artificialanalysis.ai，按任务相关模型族筛选，并记录日期与条件。最终选型仍应基于固定小任务比较：引用是否可追溯、工具调用是否稳定、中文科研写作是否可用，以及权限与数据驻留是否符合合规要求。

若网络条件不稳定，可预先保存当日页面截图作为备用；正式材料仍以在线页面为准。

## 附录 D 本地配置（以 Ollama 为例）

[Ollama](https://ollama.com/) 适合离线、隐私敏感或 API 配额耗尽时的后备。示例：

```bash
# macOS
brew install ollama
# Windows / Linux：从 ollama.com/download 安装

ollama pull qwen3:14b
ollama list
ollama run qwen3:14b
```

Ollama 默认在 `http://localhost:11434` 提供 OpenAI 兼容接口。接到 Claude Code 通常需要协议转换中间层；也可改用原生支持多 Provider 的开源 CLI。本地推理受显存限制：14B 量级通常需要较大显存或量化。

## 附录 E 使用 cc-switch 管理多个模型供应商

长期在 Anthropic、DeepSeek、智谱、Qwen、Ollama 等配置间切换时，可用 [cc-switch](https://github.com/farion1231/cc-switch)（官网 [ccswitch.io](https://ccswitch.io/)）统一管理 Provider、MCP 与 Skills：内置多套预设、托盘快速切换、可选云同步。偏好命令行者可关注 [cc-switch-cli](https://github.com/SaladDay/cc-switch-cli)。其实质是托管配置文件的便捷读写；已有稳定 shell 函数或 dotfiles 者不必强装。

## 小结

完成主线五步后，再进入第 3 章

- **顺序安装**：Node → Git →（可选）镜像 → Claude Code → 对话验证。
- **一步一验**：每层留下版本号或对话证据，排错才有依据。
- **密钥隔离**：只放环境变量或官方登录，不进项目与文档。
- **附录按需**：计费、榜单、本地模型与多供应商切换不阻塞主线。

## 本章参考资料与延伸阅读

1. Anthropic Docs. [Claude Code overview](https://docs.anthropic.com/en/docs/claude-code/overview) 与 initial setup。
2. Node.js / npmmirror / Git for Windows：安装与镜像。
3. DeepSeek / 智谱 / 通义：各控制台与 Claude 兼容文档。
4. [Artificial Analysis](https://artificialanalysis.ai/)：公开模型性能与成本对照。
5. Ollama、[cc-switch](https://ccswitch.io/)：本地推理与多 Provider 管理。
