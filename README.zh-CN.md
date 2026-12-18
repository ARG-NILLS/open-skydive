<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/media/wordmark-dark.svg">
    <img src="docs/media/wordmark.svg" width="390" alt="Open Skydive">
  </picture>
</p>

<p align="center">
  <a href="https://github.com/Valen-Team/open-skydive/releases/latest"><img src="https://img.shields.io/github/v/release/Valen-Team/open-skydive?style=flat&amp;color=3964FE&amp;labelColor=1E232C" alt="最新版本"></a>
  <a href="#download"><img src="https://img.shields.io/badge/Platforms-macOS%20%7C%20Windows%20%7C%20Linux-3964FE?style=flat&amp;labelColor=1E232C" alt="macOS、Windows、Linux"></a>
  <a href="https://github.com/Valen-Team/open-skydive/actions/workflows/ci.yml"><img src="https://github.com/Valen-Team/open-skydive/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="https://discord.gg/TcVX8ks7bw"><img src="https://img.shields.io/badge/Discord-%E5%8A%A0%E5%85%A5%E4%BA%A4%E6%B5%81-3964FE?style=flat&amp;logo=discord&amp;logoColor=white&amp;labelColor=1E232C" alt="Discord：加入交流"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-Apache_2.0-555555?style=flat&amp;labelColor=1E232C" alt="Apache 2.0"></a>
</p>

<p align="center"><b>边说边操作真实桌面，关键一步始终由你把关。</b><br>本机语音识别、蓝色虚拟指针瞄准、按证据放行低风险操作，随时人工接管。</p>

<p align="center"><a href="README.md">English</a> · <b>简体中文</b>　<a href="#workflow">工作流</a> · <a href="#download">下载安装</a> · <a href="#connections">连接与隐私</a> · <a href="#first-run">离线练习</a> · <a href="#build">从源码运行</a> · <a href="docs/getting-started.zh-CN.md">图文指南</a> · <a href="#mcp">MCP</a></p>

<a id="product-demo"></a>
<p align="center">
  <img src="docs/media/open-skydive-demo-zh.gif" width="840" alt="连续切换 Chrome 设置，打开电音模式，把两人连座改成三人连座，最后移动鼠标接管桌面">
  <br><a href="docs/media/open-skydive-demo-zh.gif?raw=true">查看 32 秒动图</a> · <a href="https://github.com/Valen-Team/open-skydive/releases/download/v0.6.0/open-skydive-demo-zh.mp4"><b>下载 80 秒有声演示</b></a>（MP4，约 12 MB）
  <br><sub>桌面实录剪辑，使用合成语音和脚本确认。海报编辑由脚本提交本地指令。</sub>
</p>

<a id="workflow"></a>

## 真实跨应用桌面工作流如何运作

选定一块显示器或框选工作区，用语音或文字下达跨应用任务（例如在浏览器打开搜索框、查资料后起草回复）：

1. **语音或文字指令。** 内置本机 Sherpa-ONNX 流式识别，中英文录音均在本机完成转写；也可以跳过约 134 MB 的语音包直接打字。
2. **透明层蓝色虚拟指针瞄准。** 规划与瞄准期间只移动穿透点击的蓝色虚拟指针，不抢占物理鼠标。实际点击时短暂借用真光标并在结束后归还；若期间检测到你按键、点击或手动接管，会立即让出控制且绝不强拉归位。
3. **低风险智能执行，关键动作必停确认。** 推荐默认 **智能审批（`askPolicy: smart`）**，仅在控件证据充分且低风险时自动放行普通导航或非敏感草稿输入；**双脑模式** 下，Valen 会基于无标记原图独立定位并给出明确低风险票，且点击的低风险票不会继承到文字输入。无论选择 **每次询问**、**智能审批** 还是仅在单脑模式且当前会话有效的 **Turbo**（双脑下禁用），发送消息、删除、支付、发布、授权、终端输入、密码框以及多行输入等不可豁免底线都会停下等待明确确认。
4. **随时人工接管或一键停止。** 任意按键、点击鼠标或按一次 **Esc** 即可中断当前任务并停止收音/播报；一秒内按两次 **Esc** 退出桌面控制。默认抗鼠标微抖，也可以在设置中开启 **移动鼠标即接管**。

> **已发布 v0.6.1 安装包 vs. 当前源码分支：** 已发布的 **v0.6.1** 安装包包含离线练习画布、本机语音、OpenAI / DeepSeek / Anthropic / OpenRouter / 手动 Ollama 与 LM Studio / 自定义服务、单脑与双脑核验、macOS 辅助功能（AX）按需共享、合并确认连续键盘输入，以及显式 `SKYDIVE_MCP_PORT` + `SKYDIVE_MCP_TOKEN` 桥接。下文标注为「源码 / 待发新版」的新能力（三档 `askPolicy`、虚拟指针借还与多显示器选区、Gemini Vision 与本机模型发现、Codex 账号接入、本机语音预热与离线 TTS、MCP 自动发现 `bridge.json`、可选 Gemini Live、Linux Wayland Portal / AppImage 打包、托盘与按住说话）位于[源码运行路径](#build)，待下一桌面版本发布。

<a id="news"></a>

## News · 版本动态

- **[v0.6.1](https://github.com/Valen-Team/open-skydive/releases/tag/v0.6.1)** · 2026-12-18　点「一键体验」即可离线试用。首页可下载语音包、检测麦克风或连接桌面。已配置用户直接进入悬浮控制栏。
- **[v0.6.0](https://github.com/Valen-Team/open-skydive/releases/tag/v0.6.0)** · 2026-12-17　首页可直接连接并测试视觉模型。明确指定的网址可直接打开，文字任务可选合并确认连续键盘输入。
- **[v0.5.0](https://github.com/Valen-Team/open-skydive/releases/tag/v0.5.0)** · 2026-12-17　用中文下指令时，可以停顿后继续说，也可以中途改口。改进了 Windows 高分屏截图和输入焦点处理。
- **[v0.4.1 预览版](https://github.com/Valen-Team/open-skydive/releases/tag/v0.4.1)** · 2026-12-16　启动页可选单脑或双脑，也可以直接进入离线练习，无需密钥。
- **[v0.4.0](https://github.com/Valen-Team/open-skydive/releases/tag/v0.4.0)** · 2026-12-15　新增「夜航现场」练习、语音包安装引导和模型连接测试。

<a id="download"></a>

## 下载安装

安装 **Open Skydive 0.6.1** 可立刻打开离线练习画布（无需密钥或桌面权限）；如需体验上述待发新版能力，请按[从源码运行](#build)启动。

| 平台 | v0.6.1 安装包 | 验证状态与说明 |
| --- | --- | --- |
| macOS · Apple 芯片 | [下载 DMG](https://github.com/Valen-Team/open-skydive/releases/download/v0.6.1/Open-Skydive-0.6.1-mac-arm64.dmg) | 拖入「应用程序」后启动。未经 Apple 公证，如被拦截请看 [macOS 首次打开步骤](docs/packaging.md#macos-first-launch)。桌面控制需授予辅助功能与录屏权限。**单脑** 视觉已支持可选流式 AX（双脑 + AX 暂不开放）。 |
| Windows · x64 | [下载 EXE](https://github.com/Valen-Team/open-skydive/releases/download/v0.6.1/Open-Skydive-0.6.1-windows-x64.exe) | 运行安装程序后从「开始」菜单打开。未签名安装包可能触发 SmartScreen 提示。目标窗口需为普通权限，原生输入已由自动化模拟事件测试覆盖。 |
| Linux · x64（X11） | [下载 DEB](https://github.com/Valen-Team/open-skydive/releases/download/v0.6.1/open-skydive_0.6.1_amd64.deb) | Linux 完整桌面控制的**已验证路径**（需 `libX11`、`libXtst`）。Release 同时提供便携 `.tar.gz`。 |
| Linux · x64（Wayland / AppImage） | 源码构建（`npm run package:linux -- --appimage`） | **真机待验证（仅完成协议模拟与打包结构校验）。** 源码支持 `xdg-desktop-portal`（`RemoteDesktop` + `ScreenCast`，不回退 XWayland；无全局指针采样时禁用光标借还，无焦点追踪时禁用键盘注入，可用 `SKYDIVE_WAYLAND_PORTAL=0` 关闭）及 AppImage 构建参数。完整桌面控制请继续使用 X11。 |

[0.6.1 全部下载](https://github.com/Valen-Team/open-skydive/releases/tag/v0.6.1) · [SHA-256 校验和](https://github.com/Valen-Team/open-skydive/releases/download/v0.6.1/SHA256SUMS.txt) · [代码签名策略](docs/packaging.md#code-signing-policy) · [隐私策略](#privacy) · [安装和排障](docs/packaging.md) · [历史版本](https://github.com/Valen-Team/open-skydive/releases)

终端一行命令安装 **v0.6.1**（自动校验 Release 的 SHA-256 摘要后落盘）：

```sh
# macOS（Apple 芯片）或 Linux（x64）
curl -fsSL https://raw.githubusercontent.com/Valen-Team/open-skydive/main/scripts/install.sh | sh

# macOS Homebrew 安装
brew tap valen-team/skydive https://github.com/Valen-Team/open-skydive
brew install --cask valen-team/skydive/open-skydive
```

```powershell
# Windows（64 位 PowerShell）
irm https://raw.githubusercontent.com/Valen-Team/open-skydive/main/scripts/install.ps1 | iex
```

<a id="connections"></a>
<a id="privacy"></a>

## 连接方式、隐私与操作边界

Open Skydive 不含遥测采集，除非由用户明确触发或配置，不会向外部网络传输任何信息。粘贴密钥时仅在本机推荐服务商；对共用 `sk-` 前缀的密钥，必须由你先选定目标服务后才会发送验证请求。

| 连接方式 | 可用范围 | 所需条件 | 截图与音频发往哪里 | 双脑复核与费用说明 |
| --- | --- | --- | --- | --- |
| **离线画布 / 本地指令** | v0.6.1 与源码 | 无需密钥（可选约 134 MB 本机语音包） | 截图与音频均留在本机 | 无远端请求；免费 |
| **OpenAI** | v0.6.1 与源码 | `OPENAI_API_KEY`（默认 `gpt-6.1-terra`） | 截图、指令、转写片段与近期操作发往 OpenAI；语音留在本机 | 开启双脑时默认把无标记工作区截图与转写发给 Valen（或自配 `SKYDIVE_DUAL_DECIDER`）；API 按量计费 |
| **DeepSeek** | v0.6.1 与源码 | `DEEPSEEK_API_KEY`（默认 `deepseek-flash`） | 同上发往 DeepSeek；若开启提前定位，打开麦克风即发一张截图 | 双脑同上；API 按量计费 |
| **Gemini Vision** | 源码 / 待发新版 | `GEMINI_API_KEY`、`GEMINI_MODEL`（默认 `gemini-2.5-flash`） | 截图、指令、转写片段与近期操作发往 `generativelanguage.googleapis.com`；语音留在本机 | 双脑同上；按 Google AI API 计费 |
| **Anthropic Claude** | v0.6.1 与源码 | `ANTHROPIC_API_KEY`（默认 `claude-sonnet-4-5`） | 截图与上下文发往 Anthropic Messages API；语音留在本机 | 双脑同上；API 按量计费 |
| **OpenRouter** | v0.6.1 与源码 | `OPENROUTER_API_KEY` | 截图与上下文发往 OpenRouter Chat Completions；语音留在本机 | 双脑同上；API 按量计费 |
| **本机 Ollama / LM Studio** | v0.6.1 手动填；源码支持自动发现 | 本机运行 `127.0.0.1:11434`（Ollama）或 `127.0.0.1:1234`（LM Studio）并装有视觉模型（选用时用内置蓝方块图校验） | **纯本机单脑：** 截图与语音留在本机，失败绝不回退云端 | 若主动开启远端双脑复核，共享前会明确披露接收方；纯本机无 API 费用 |
| **Codex 账号** | 源码 / 待发新版 | 本机安装官方 Codex CLI 并走官方登录（**已实测 macOS `codex-cli 0.172.0`**；Windows / Linux CLI 待验证） | 通过本机 `codex app-server` stdio 最小权限隔离运行（禁用外部工具、MCP、联网搜索与历史持久化，首版关闭流式预览与 AX）；截图发往你的 Codex 账号后端；语音留在本机 | 双脑同上；使用你的 Codex 账号额度，免填 API Key |
| **Gemini Live** | 源码 / 待发新版（默认关闭） | `GEMINI_API_KEY`（默认 `GEMINI_LIVE_MODEL=gemini-live-1`），且分别确认开启实时语音与选区画面 | 实时音频发往 Gemini Live；仅在单独开启画面共享后发送选区画面 | 无画面时仅对话，不执行桌面动作；候选动作经会话核验，不绕过双脑；实时音视频按 API 计费 |
| **自定义服务** | v0.6.1 与源码 | 服务地址（公网须 HTTPS；本机/内网允许明文 HTTP）、模型 ID、可选密钥 | 截图与上下文发往你配置的服务端（Responses 或 Chat Completions） | 双脑同上；按所选服务计费 |

**核心安全、焦点与停止边界：**
- **谁在做双脑复核：** 默认由托管 Valen 4B 基于无标记原图独立定位并判风险；也可通过 `SKYDIVE_DUAL_DECIDER` 切换为 `planner`、`decisions` 或 `jev`，详见[决策服务配置](docs/performance.md#decision-providers)。
- **光标借还与窗口焦点：** 规划和瞄准只动透明层蓝色虚拟指针；真实点击会短暂借用并归还物理光标，点击、拖动、滚动与输入可能切换前台窗口，键盘输入始终发往当前焦点窗口。
- **语音预热与本机离线 TTS（源码 / 待发新版）：** 语音包就绪后可在待命页无采集后台预热（不打开麦克风、不采 PCM，可在设置中或用 `SKYDIVE_SPEECH_WARMUP=0` 关闭）。本机离线 TTS 默认关闭（macOS `say` / Windows SAPI / Linux `spd-say` 或 `espeak-ng`），开口/按键/Esc 立即停播，带外放防回声自激，不朗读密码或整屏文字。
- **托盘与按住说话（源码 / 待发新版）：** 托盘常驻、**开机静默自启**（仅适用于 macOS 与 Windows，Linux 下隐藏）与面板内按住说话（PTT）默认关闭。隐藏到托盘前会立即停止麦克风、抓屏、Gemini Live、TTS 与 MCP 桌面画面访问。
- **一键停止：** 按一次 **Esc** 中断任务并停麦/停播；一秒内按两次 **Esc** 退出桌面控制。

[隐私策略](https://valen-team.github.io/zh-Hans/open-skydive/start/models-and-privacy/#privacy-policy) · [图文上手与排障](docs/getting-started.zh-CN.md) · [环境变量清单](.env.example)

<a id="first-run"></a>

## 一分钟离线体验（免密钥、免权限）

在桌面应用点 **一键体验**，或直接打开[在线练习画布](https://valen-team.github.io/open-skydive/demo/) / [单文件 HTML](https://github.com/Valen-Team/open-skydive/releases/download/v0.6.1/open-skydive.html)：

1. **改海报。** 打开 **♫ 夜航现场 → 海报**，粘贴指令后按 **Enter**：

   ```text
   把海报底色换成奶油黄，日期改到8月24日，把 ALL NIGHT 贴纸贴到唱片上
   ```

   核对黄色底色、**08.24** 和唱片上的贴纸。点 **导出** 保存可编辑的 `.excalidraw` 文件。
2. **换连座。** 打开 **选座**，依次输入 `选两个连座，越靠前越好`、`我们三个人坐第三排中间`，核对座位从 **A4–A5** 换到 **C4–C6**。

<a id="local"></a>

### 免密钥用本地指令控制浏览器

1. 下载[徒步手册](docs/field-guide-zh.html?raw=true)并在浏览器打开。在桌面应用点 **控制电脑 → 框选工作区** 框住网页。
2. 选 **本地指令**，关闭 **只标注，不操作**，点 **开启主屏控制**。
3. 点击网页让其获得焦点，在浮动条输入 `查找，然后输入“日落山脊”`，按 Enter 并逐步确认，核对出发时间 **17:40**。

<a id="build"></a>

## 从源码运行（体验待发新版全部能力）

需要图形桌面、**Node.js 22.12+** 与 npm：

```sh
git clone https://github.com/Valen-Team/open-skydive.git
cd open-skydive
npm ci
npx install-electron
npm start
```

无需截屏或输出密钥，一条命令诊断本机权限、语音、离线 TTS 与显示后端状态：

```sh
node tools/doctor.mjs --json
```

<a id="mcp"></a>

## MCP 与 Coding Agent 接入

源码仓库自带零依赖 stdio MCP 服务（`desktop/mcp.mjs`，需 Node.js 22.12+），可接入 **Claude Code**、**Codex**、**Cursor** 与 **OpenCode**：

```sh
# 只读状态自检（不截屏、不上传图片、不打印令牌）
node desktop/mcp.mjs --status

# 输出对应客户端配置片段或命令
node desktop/mcp.mjs --print-config claude
node desktop/mcp.mjs --print-config codex
node desktop/mcp.mjs --print-config cursor
node desktop/mcp.mjs --print-config opencode
```

- **已发布 v0.6.0–v0.6.1 安装包：** 仅支持显式环境变量 `SKYDIVE_MCP_PORT` 与 `SKYDIVE_MCP_TOKEN` 连接桌面桥接。
- **当前源码 / 待发新版：** 在桌面高级设置 **语音与操作选项** 下新增默认关闭的 **允许本机 MCP 自动发现**（写入权限为 `0700`/`0600` 的 `bridge.json`，Windows 校验当前用户 ACL；同系统账号下其他进程可读），并提供 Agent 安装引导技能 `skills/open-skydive/SKILL.md`。
- `skydive_act` 默认 dry-run（`live: false`），真实执行始终遵守只标注模式、审批门禁、共享选区边界与鼠标接管。

- [MCP 配置与权限边界指南](docs/mcp.md) · [测试](docs/testing.md) · [性能实测](docs/performance.md) · [构建安装包](docs/packaging.md#build-from-source)
- [项目文档](https://valen-team.github.io/zh-Hans/open-skydive/) · [Hugging Face](https://huggingface.co/spaces/Valen-Team/Open-Skydive?lang=zh) · [Valen-Decision](https://github.com/Valen-Team/Valen) · [Roller](https://github.com/Valen-Team/Roller)

Open Skydive 是 [Valen Team](https://github.com/Valen-Team) 独立开发的 [OpenAI Skydive](https://openai.com/index/meet-skydive/) 开源替代方案，与 OpenAI 无隶属关系。[技术观察与局限](docs/observations.md) · [Apache 2.0 许可证](LICENSE)

## 社区交流

### 加入 Discord 和微信群

欢迎加入 [Valen Team Discord](https://discord.gg/TcVX8ks7bw)，或扫描下方二维码加入 **Open Skydive 交流群**！分享你用语音完成的桌面操作、交流使用技巧，或告诉我们你希望下一个版本支持什么。

<p align="center">
  <a href="docs/media/wechat-group.png"><img src="docs/media/wechat-group-compact.svg" width="172" height="172" alt="用微信扫码加入 Open Skydive 交流群"></a>
  <br><sub>请在 2026 年 12 月 22 日前扫码。若已过期，欢迎在 <a href="https://github.com/Valen-Team/open-skydive/issues">Issues</a> 留言提醒我们更新。</sub>
</p>

### 贡献者

感谢每一位为 Open Skydive 编写代码、完善文档和测试桌面操作的朋友！[查看全部贡献者](https://github.com/Valen-Team/open-skydive/graphs/contributors)

<table>
  <tr>
    <td align="center"><a href="https://github.com/Liuziyu77"><img src="https://github.com/Liuziyu77.png?size=128" width="64" height="64" alt="Liuziyu77"><br><sub><b>Liuziyu77</b></sub></a></td>
    <td align="center"><a href="https://github.com/SYuan03"><img src="https://github.com/SYuan03.png?size=128" width="64" height="64" alt="SYuan03"><br><sub><b>SYuan03</b></sub></a></td>
    <td align="center"><a href="https://github.com/yuhangzang"><img src="https://github.com/yuhangzang.png?size=128" width="64" height="64" alt="yuhangzang"><br><sub><b>yuhangzang</b></sub></a></td>
    <td align="center"><a href="https://github.com/caseclose"><img src="https://github.com/caseclose.png?size=128" width="64" height="64" alt="caseclose"><br><sub><b>caseclose</b></sub></a></td>
    <td align="center"><a href="https://github.com/qiaowoo"><img src="https://github.com/qiaowoo.png?size=128" width="64" height="64" alt="qiaowoo"><br><sub><b>qiaowoo</b></sub></a></td>
    <td align="center"><a href="https://github.com/FreeCodeBaby"><img src="https://github.com/FreeCodeBaby.png?size=128" width="64" height="64" alt="FreeCodeBaby"><br><sub><b>FreeCodeBaby</b></sub></a></td>
    <td align="center"><a href="https://github.com/o0stinger0o"><img src="https://github.com/o0stinger0o.png?size=128" width="64" height="64" alt="o0stinger0o"><br><sub><b>o0stinger0o</b></sub></a></td>
    <td align="center"><a href="https://github.com/cbbtoagi"><img src="https://github.com/cbbtoagi.png?size=128" width="64" height="64" alt="cbbtoagi"><br><sub><b>cbbtoagi</b></sub></a></td>
  </tr>
  <tr>
    <td align="center"><a href="https://github.com/wenkangwei"><img src="https://github.com/wenkangwei.png?size=128" width="64" height="64" alt="wenkangwei"><br><sub><b>wenkangwei</b></sub></a></td>
    <td align="center"><a href="https://github.com/brixtonpham"><img src="https://github.com/brixtonpham.png?size=128" width="64" height="64" alt="brixtonpham"><br><sub><b>brixtonpham</b></sub></a></td>
    <td align="center"><a href="https://github.com/Aaryanxvi"><img src="https://github.com/Aaryanxvi.png?size=128" width="64" height="64" alt="Aaryanxvi"><br><sub><b>Aaryanxvi</b></sub></a></td>
    <td align="center"><a href="https://github.com/yumestk"><img src="https://github.com/yumestk.png?size=128" width="64" height="64" alt="yumestk"><br><sub><b>yumestk</b></sub></a></td>
  </tr>
</table>
