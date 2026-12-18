# 第一次使用 Open Skydive

[English](getting-started.md) · [下载 v0.6.1](../README.zh-CN.md#download) · [从源码运行](../README.zh-CN.md#build) · [MCP 指南](mcp.md)

> **已发布 v0.6.1 安装包 vs. 当前源码分支：** 文中标注 **（源码 / 待发新版）** 的能力位于当前源码仓库（`npm start`）并计划随下一桌面版本发布。已发布的 **v0.6.1** 安装包包含离线练习画布、本机语音、OpenAI / DeepSeek / Anthropic / OpenRouter / 手动 Ollama 与 LM Studio / 自定义服务、单脑与双脑核验、合并确认连续键盘输入、macOS 辅助功能（AX）按需共享，以及显式 `SKYDIVE_MCP_PORT` + `SKYDIVE_MCP_TOKEN` 桥接。

## 1. 离线改一张海报（免密钥、免权限）

打开 **Open Skydive**，点 **一键体验**。画布会换配色、把标题改成 Golden Hour，再圈出收藏。想自己操作，可以点 **进入练习画布**。[单文件 HTML](open-skydive.html?raw=true) 仅支持页面内练习。

<img src="media/launch-zh.png" width="560" alt="欢迎页可一键体验、设置语音或连接真实桌面">

打开 **♫ 夜航现场 → 海报**，粘贴这句话并按 Enter：

```text
把海报底色换成奶油黄，日期改到8月24日，把 ALL NIGHT 贴纸贴到唱片上
```

检查底色、**08.24** 和唱片上的贴纸。点 **导出** 保存可编辑的 `.excalidraw` 文件，点 **×** 返回画布。这个练习使用本地规则。[看首次打开和上手实录](media/first-run-zh.mp4?raw=true)

## 2. 不用密钥，在浏览器里查找出发时间

1. 下载[示例徒步手册](field-guide-zh.html?raw=true)，用浏览器打开。
2. 在桌面应用中先点 **控制电脑** 打开设置区，在其中选择 **目标显示器**（源码 / 待发新版支持多显示器与该屏选区；欢迎页连接真实桌面时该标签为 **共享屏幕**；若同尺寸双屏无法唯一确定来源，会停下提示重新选择，不会默默退回主屏），再点 **框选工作区** 框住网页。
3. 选择 **本地指令**，关闭 **只标注，不操作**，点 **开启主屏控制**。
4. 点一下网页让浏览器获得焦点，在浮动控制条输入 `查找，然后输入“日落山脊”`，按 Enter。
5. 核对目标窗口，分别点 **确认执行** 允许查找快捷键和文字输入。浏览器应高亮“日落山脊”，出发时间是 **17:40**。

**虚拟指针、窗口焦点与接管规则：**
- 框选限制截图和指针范围；键盘输入始终发往当前焦点窗口，真实点击也可能切换前台窗口。
- **（源码 / 待发新版）** 规划与瞄准期间仅移动透明叠加层上的蓝色虚拟指针；实际点击时短暂借用物理光标并在结束后归还，若期间你移动、点击或按键接管，会立即让出控制且绝不强拉归位。
- 默认抗鼠标微抖（按鼠标键、打字或按 **Esc** 即可接管），也可在设置中开启 **移动鼠标即接管**。
- 按一次 **Esc** 中断当前任务并停麦/停播；一秒内按两次 **Esc** 退出桌面控制。已发出的操作无法撤回。

桌面控制和本地快捷指令开启时，输入「在 Edge 浏览器打开 https://example.com」会把网址直接交给已安装的浏览器。模型建议的点击和输入仍按审批设置执行。

## 3. 连接视觉模型与选择审批档位

<a id="model-setup"></a>

### 配置视觉模型

在首页点 **连接真实桌面**（若在练习画布中，先点 **返回首页**）。切换服务商会清空尚未保存的密钥。

- **本机密钥前缀推荐（源码 / 待发新版）：** 粘贴 API 密钥仅在本机推荐服务商；遇到 `sk-` 这类共用前缀时，必须由你先选定目标服务后才会发起网络请求。
- **OpenAI：** 默认选中 `gpt-6.1-terra`。粘贴[在 OpenAI 平台创建的密钥](https://platform.openai.com/api-keys)并点 **测试连接**。在 **更多设置 → 模型连接** 中可切换 `gpt-6-luna`、`gpt-6.2-sol` 或支持 Responses 图片输入和 JSON 输出的自定义模型 ID。
- **DeepSeek：** 使用 DeepSeek V4.1 Flash（`deepseek-flash`）。粘贴[在 DeepSeek 开放平台创建的密钥](https://platform.deepseek.com/api_keys)并点 **测试连接**。
- **Gemini Vision（源码 / 待发新版）：** 原生接入 Google Gemini Vision（`GEMINI_API_KEY`，默认 `GEMINI_MODEL=gemini-2.5-flash`）。粘贴 Google AI Studio 密钥并点 **测试连接**。
- **Anthropic Claude 与 OpenRouter：** 各自提供独立服务商入口（`ANTHROPIC_API_KEY`、`OPENROUTER_API_KEY`）。
- **本机模型（Ollama / LM Studio）：**
  - **v0.6.1：** 先在本机启动 Ollama 或 LM Studio，填入已安装的视觉模型 ID 并沿用预填本机地址，无需鉴权时密钥可留空。
  - **源码 / 待发新版：** 在启动页点 **本机模型** 会自动只读探测固定回环 `127.0.0.1:11434`（Ollama）与 `127.0.0.1:1234`（LM Studio），禁用代理与重定向（可点 **重新检测** 刷新），并显示 **验证并选用**（用内置蓝方块测试图校验视觉能力，纯文本模型会被拦截）。在 **更多设置 → 模型连接** 中则点 **检测本机模型** 填充下拉列表。**纯本机单脑** 失败绝不回退云端；若开启远端 **双脑** 复核，共享前会明确披露接收方。
- **Codex 账号，免填 API 密钥（源码 / 待发新版）：** 通过本机 `codex app-server` stdio 以最小权限只读隔离运行（禁用全部外部工具、MCP、联网搜索与历史持久化；仅在主动点 **登录 Codex 账号** 时走官方登录；首版关闭流式预览与 AX）。**已在 macOS 实测 `codex-cli 0.172.0`**；Windows / Linux CLI 待验证。
- **自定义服务：** 填入 **服务地址**（公网须 HTTPS；本机/内网允许明文 HTTP）、**主模型** ID、可选 **API 密钥** 及 **API 协议**（**Responses** `/v1/responses` 或 **Chat Completions** `/v1/chat/completions`）。

配置完成后，下次启动会直接显示悬浮控制栏，启动与解锁都不会自动截屏或录音。点 **返回首页** 可回到欢迎页。

### 测试连接并选择共享范围

1. 点 **测试连接**。视觉通道会发送一张内置测试图和固定短文本，验证图片输入与 JSON 输出；云端接口可能产生 API 费用。
2. 共享整块所选屏幕时，核对服务商与权限后点 **允许截图并开启桌面控制**；只共享部分画面时，打开 **更多设置** 应用连接，再点 **框选工作区** 框住目标窗口。
3. 让屏幕显示徒步手册，先试试 `圈出出发时间`，再尝试打开搜索框并输入查询词等跨步骤任务。

密钥默认只在本次运行有效，系统支持加密存储时可选择记住密钥。应用新连接会替换已保存记录。[启动环境变量](../.env.example)

**数据与 macOS 辅助功能（AX）：** 视觉任务会向所选服务商发送截图、指令、转写片段与近期操作；开启 DeepSeek 提前定位后，打开麦克风即发一张截图。在 macOS **单脑** 视觉模式下，主动勾选 **共享可见控件信息（辅助功能）** 还会发送工作区内可见控件名称、父级上下文、角色、状态与归一化几何信息（源码 / 待发新版已在单脑视觉下支持流式 AX，**双脑 + AX** 暂不开放）；输入框正文与密码字段保留在本机。关闭开关、切换范围/模型/连接或设置 `SKYDIVE_AX_TREE=0` 即停止采集。

### 选择单脑或双脑与审批档位

建议先选 **单脑**（单个视觉模型规划下一步），或开启 **双脑**（默认由 **Valen 4B** 基于无标记原图独立判断意图、定位、风险与结果；位置不一致会拦截点击，额外请求可能增加延迟与费用）。

**三档审批策略（`askPolicy`，源码 / 待发新版）：**

| 审批档位 | 行为说明 |
| --- | --- |
| **每次询问**（`always`） | 每次真实点击、拖动、键入和按键都需明确确认，禁用自动倒计时与合并批准。 |
| **智能审批（推荐）**（`smart`） | 仅自动执行控件与后果证据充分的低风险操作。**双脑** 下要求无标记原图独立定位一致且明确获得低风险票（点击的低风险票不会继承到文字输入）；复核失败绝不降级为单脑自动点击。 |
| **Turbo（仅本次生效）**（`turbo`） | **仅在单脑（Single）模式下可用**（双脑模式下禁用）且不持久化（切换共享范围、结束控制或重启即清除）。可加速已验证的连续编辑、导航与非敏感拖动，仍逐步核实范围与焦点；发送消息依然逐次确认。 |

**不可豁免安全底线（三档均必问）：** 发送、删除、支付、发布、授权、终端输入、密码/敏感控件、受保护区域、危险快捷键以及多行文本输入在任何档位都必须等待人工明确确认。

*（已发布的 **v0.6.1** 安装包中，桌面点击需逐次确认，文字任务可在 **语音与操作选项** 中可选开启 **合并确认连续键盘输入**。）*

如需自定义双脑复核方（如 `SKYDIVE_DUAL_DECIDER=jev` 配合 `TYPESAFE_API_KEY`、`SKYDIVE_DUAL_DECIDER=decisions` 或 `SKYDIVE_DUAL_DECIDER=planner`），详见[决策服务配置](performance.md#decision-providers)。任务中可以说「改口，标题照旧，改选晚场」，使旧待确认动作失效并重新观察界面。

<details>
<summary>DeepSeek Flash 文本模式的可选核验</summary>

在 **自定义服务** 中选择 **Responses** 时，`deepseek-v4.1-flash` 和带四位数字后缀的 ID 沿用 OCR 文本路径；若该部署支持图片输入，可选 **Chat Completions** 使用视觉功能。

开启「用决策模型核对任务结果」后，应用可在本地检查练习画布上的收藏、取消收藏和重置，其他任务由核验模型对照目标与 OCR 文本或画布状态判断。此选项默认关闭，启用后默认使用 Valen，也可配置 `SKYDIVE_GOAL_DECIDER=jev` 和 `TYPESAFE_API_KEY`。

</details>

## 4. 本机语音、离线 TTS、Gemini Live 与托盘控制

### 本机中英语音识别

首页点 **设置语音 → 下载语音包**（约 134 MB），下载后自动校验 SHA-256。点 **开始检测**，允许麦克风访问后观察本机音量条（6 秒后自动停止）。录音留在本机；只想打字可跳过此步骤。

- **待命无采集预热（源码 / 待发新版）：** 语音包就绪后，待命页可在后台预加载识别模型，不打开麦克风、不采 PCM、不发网络请求。可在设置中关闭，或设置 `SKYDIVE_SPEECH_WARMUP=0`。
- **本机离线语音播报 / TTS（源码 / 待发新版，默认关闭）：** 自动挑选可用的本机离线音色（macOS `say` / Windows SAPI / Linux `spd-say` 或 `espeak-ng`）。开口（耳机模式）、按键或按 **Esc** 立即停播；默认开启外放防回声自激，且绝不朗读密码或整屏文字。

### 可选 Gemini Live（源码 / 待发新版，默认关闭）

Gemini Live 默认关闭，需要 `GEMINI_API_KEY`（默认 `GEMINI_LIVE_MODEL=gemini-live-1`）并分别确认开启实时语音与选区画面共享（实时音视频按 API 计费）。未开启画面共享时仅作语音对话，不执行任何桌面动作；开启选区画面后，候选动作仍经 Open Skydive 会话核验与审批门禁，不会绕过双脑复核。

### 可选托盘常驻与按住说话（源码 / 待发新版，默认关闭）

托盘常驻、**开机静默自启**（仅适用于 macOS 与 Windows，Linux 下隐藏）与面板内按住说话（PTT）默认关闭。隐藏到托盘前会立即停止麦克风、抓屏、Gemini Live、离线 TTS 与 MCP 桌面画面访问；重新唤出不会恢复上次未完成的操作。

<a id="demos"></a>

## 5. 跟着实录用语音操作

[按时间查看两段视频的全部口令和动作数](examples/voice-commands.md)。前两段用[源码版](../README.zh-CN.md#build)、英文菜单和带英文数据的 Tesseract。按第 2 节框选应用，打开 **语音与操作选项 → 本地文字定位**，关闭 **只标注，不操作**。把浮动条拖到右下角，点麦克风。每次说一条，核对目标并确认，等动作完成再继续。

**[编辑 PPTX](media/impress-voice.mp4?raw=true)**　用 LibreOffice Impress 打开[原稿副本](examples/Studio.pptx?raw=true)，让第一页的画布获得焦点。

1. 说 `Press tab, then press enter, then select all`，选中标题后说 `Type chasing light, then page down`。
2. 通过 **Slide → Move → Slide Down** 把徒步照片移到湖景之后。菜单顺序会因版本而异，请核对高亮项。
3. 逐页改标题，保存后从头放映。说 `Page down` 翻页，对照[实录保存的文件](examples/Chasing-light.pptx?raw=true)。

**[在 JupyterLab 导出报告](media/jupyter-voice.mp4?raw=true)**　把 [Study.ipynb](examples/Study.ipynb?raw=true) 下载到空目录。需要 pandas 和 Matplotlib，实录使用 Matplotlib 3.10.1 附带的 `Stocks.csv`。

1. 下载版把辅助函数放在最上面的代码格。展开检查，确认可信后运行。点选 `# 01` 左侧的空白区域。
2. 说 `Press up then press enter then select all`，再说 `Type market review, then click run, then press down, then press enter`。
3. 说 `Click Run, then click Run Selected Cell` 读入数据。在空白单元格中用 `Press enter, then type prices, then click run, then press down, then press enter` 查看原始数据。确认变量名为小写 `prices`。
4. 继续逐格运行，等待两张图和 **Saved** 提示。用浏览器打开生成的 `Report.html`，对照[实录导出的报告](examples/Report.html?raw=true)。

**[LibreOffice Calc 计算平均值](media/calc-averages.mp4?raw=true)**　选择 DeepSeek 单脑模式，打开[练习表格](examples/browser-timings.xlsx?raw=true)，选中 **B12**。依次说「计算单脑的平均耗时并填入当前单元格」「按一下右方向键就结束任务」「计算双脑的平均耗时并填入当前单元格」。第三句之前确认选中 **C12**。两条公式应为 `=AVERAGE(B6:B11)` 和 `=AVERAGE(C6:C11)`，结果分别为 **5665.33** 和 **5650.67** 毫秒。数据来自[12 次实测](benchmarks/native-browser.json)。

## 6. 环境诊断、MCP 与常见问题

在源码仓库中运行只读环境自检：

```sh
node tools/doctor.mjs --json
```

接入 **Claude Code**、**Codex**、**Cursor** 或 **OpenCode**（MCP）：

```sh
node desktop/mcp.mjs --status
node desktop/mcp.mjs --print-config claude
```

- 已发布 **v0.6.0–v0.6.1** 安装包仅支持显式环境变量 `SKYDIVE_MCP_PORT` 与 `SKYDIVE_MCP_TOKEN`。
- 当前源码 / 待发新版在桌面设置 **语音与操作选项** 下新增默认关闭的 **允许本机 MCP 自动发现**（写入同系统账号可读的私有 `bridge.json`），并提供引导技能 `skills/open-skydive/SKILL.md`，详见 [docs/mcp.md](mcp.md)。

### 遇到问题

- **无法控制窗口：** macOS 需在“隐私与安全性”中授予**辅助功能**与**录屏**权限；Windows 请使用普通权限窗口；Linux 完整桌面控制的**已验证路径仍为 X11**（需 `libX11`、`libXtst`），Wayland Portal（`xdg-desktop-portal` `RemoteDesktop` + `ScreenCast`，不回退 XWayland，可用 `SKYDIVE_WAYLAND_PORTAL=0` 关闭）与 Linux x64 AppImage（`npm run package:linux -- --appimage`）目前均为**真机待验证（仅完成协议模拟与打包结构校验）**。
- **连接失败或本机模型被拒绝：** 检查网络、密钥、额度与模型权限；本机 Ollama / LM Studio 模型必须通过内置蓝方块测试图校验，纯文本模型会被拒绝。
- **Codex 账号不可用：** 确认已安装官方 `codex` CLI（macOS 已实测 `codex-cli 0.172.0`，Windows / Linux 待验证）并通过 **登录 Codex 账号** 登录；若无法通过只读隔离校验，入口会保持阻止状态。
- **定位不准：** 缩小共享工作区选区，同时保留目标周围的文字标签。
- **语音包下载失败：** 默认从 GitHub 直连下载。如速度较慢，可设置 `SKYDIVE_GITHUB_MIRRORS=auto` 或[离线安装](packaging.md#optional-speech-pack)。
