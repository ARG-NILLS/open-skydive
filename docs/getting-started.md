# Your first session with Open Skydive

[简体中文](getting-started.zh-CN.md) · [Download v0.6.1](../README.md#download) · [Run from source](../README.md#build) · [MCP setup](mcp.md)

> **v0.6.1 installer vs. source checkout:** Sections marked **(source / next release)** describe capabilities currently in the source repository (`npm start`) and queued for the next desktop release. Published **v0.6.1** installers include the offline canvas, local speech, OpenAI / DeepSeek / Anthropic / OpenRouter / manual Ollama & LM Studio / Custom endpoints, Single & Dual verification, grouped keyboard approvals, macOS AX opt-in, and explicit `SKYDIVE_MCP_PORT` + `SKYDIVE_MCP_TOKEN` bridge mode.

## 1. Try the offline practice canvas (no key or permissions)

Launch **Open Skydive** and click **Try the demo**. Watch the canvas change colors, rename the poster to Golden Hour and circle the favorite button. Choose **Open practice canvas** to try your own commands. The [standalone HTML](open-skydive.html?raw=true) supports in-page exercises only.

<img src="media/launch-en.png" width="560" alt="Welcome with the demo, speech setup and desktop connection options">

Open **♫ Moon Beat → Poster**, paste this command and press Enter:

```text
Make the poster butter yellow, move the date to August 24, and put the sticker on the record
```

Check the yellow background, **08.24** and the sticker. **Export** saves an editable `.excalidraw` file. Click **×** to return. This exercise uses local rules. [Watch the first-run recording](media/first-run-en.mp4?raw=true)

## 2. Control a browser page without an API key

1. Download the [sample field guide](field-guide.html?raw=true) and open it in a browser.
2. In the desktop app, click **Control desktop** to open the desktop control settings, choose the **Target display** (source / next release supports choosing a secondary display; on the welcome screen this selector is labeled **Display**; if two identical-size displays cannot be uniquely matched, Open Skydive stops and asks you to re-select rather than falling back to the primary screen), then click **Select area** and drag around the page.
3. Choose **Local commands**, turn off **Guide only** and click **Enable desktop**.
4. Click the page to focus it. Enter `find then type "Sunset Ridge"` in the floating bar and press Enter.
5. Check the target window and **Approve** the Find shortcut and text separately. Look for “Sunset Ridge” highlighted beside **17:40**.

**Virtual pointer, focus and takeover:**
- The selection limits screenshots and pointer targets. Keystrokes always go to the focused window, and real clicks can focus the target window.
- **(Source / next release)** While planning and aiming, Open Skydive moves only the blue virtual pointer on a transparent overlay. Real clicks briefly borrow your physical cursor and return it afterward; if you click, type or move to take over, Open Skydive yields immediately and never forces the cursor back.
- By default, minor mouse bumps during planning are ignored; press a mouse button, type, or press **Esc** to interrupt. You can turn on **Move mouse to take over** in settings if you want pointer motion alone to pause execution.
- Press **Esc** once to interrupt the task and stop the mic/playback; press **Esc twice within one second** to exit desktop control. Completed actions stay in effect.

With desktop control and local shortcuts enabled, a direct request such as `Open https://example.com in Edge` sends that address to the installed browser. Model-proposed clicks and typing still follow the approval settings.

## 3. Connect a vision model and choose approval policy

<a id="model-setup"></a>

### Configure your model connection

Choose **Connect your desktop** on the welcome screen (from the practice canvas, click **Home** first). Switching providers clears the unsaved key you just entered.

- **Local key detection (source / next release):** Pasting an API key recommends a provider locally only. For shared prefixes such as `sk-`, Open Skydive asks you to pick the destination provider before sending any network request.
- **OpenAI:** Selected by default with `gpt-6.1-terra`. Paste your [OpenAI API key](https://platform.openai.com/api-keys) and click **Test connection**. Use **More settings → Model connection** to choose `gpt-6-luna`, `gpt-6.2-sol` or a custom model ID supporting Responses image input and JSON output.
- **DeepSeek:** Uses DeepSeek V4.1 Flash (`deepseek-flash`). Paste your [DeepSeek API key](https://platform.deepseek.com/api_keys) and click **Test connection**.
- **Gemini Vision (source / next release):** Uses native Google Gemini Vision (`GEMINI_API_KEY`, default `GEMINI_MODEL=gemini-2.5-flash`). Paste your Google AI Studio key and click **Test connection**.
- **Anthropic Claude & OpenRouter:** Dedicated provider options (`ANTHROPIC_API_KEY`, `OPENROUTER_API_KEY`).
- **Local models (Ollama / LM Studio):**
  - **v0.6.1:** Start Ollama or LM Studio locally, enter the installed vision model ID, use the prefilled loopback URL and leave the key blank if unauthenticated.
  - **Source / next release:** On the welcome screen, clicking **Local models** automatically runs read-only discovery on fixed loopback addresses `127.0.0.1:11434` (Ollama) and `127.0.0.1:1234` (LM Studio) with proxies and redirects disabled (use **Rescan** to refresh), and offers **Verify & use** to test vision capability with a built-in blue-square image. Inside **More settings → Model connection**, click **Scan local models** to populate the model dropdown. Pure local **Single** mode keeps screenshots and transcripts on-device and never falls back to cloud services; enabling remote **Dual** verification explicitly discloses the verifier endpoint before sharing.
- **Codex account, no API key (source / next release):** Uses local `codex app-server` over stdio in an isolated read-only session (all external tools, MCP, web search and history persistence are disabled; official login runs only when you click **Sign in with Codex**; initial version keeps streaming preview and AX off). **Verified on macOS with `codex-cli 0.172.0`**; Windows and Linux CLI remain pending verification.
- **Custom endpoint:** Enter the **Base URL** (`HTTPS` for public hosts; `HTTP` allowed only on localhost/private IP and sends requests unencrypted), **Model ID**, optional **API key**, and **API protocol** (**Responses** `/v1/responses` or **Chat Completions** `/v1/chat/completions`).

With a vision model configured, returning launches open directly at the floating bar without starting screen capture or the microphone. Click **Home** to revisit Welcome.

### Test the connection and choose what to share

1. Click **Test connection**. Vision probes send a built-in test image and a fixed prompt to verify image input and JSON output. API fees may apply on cloud endpoints.
2. To share the entire selected display, review the recipient and permissions, then click **Allow screenshots and desktop control**. To limit sharing, open **More settings**, apply the connection, then choose **Select area** and drag around the working window.
3. With the field guide visible, try `Circle the start time` first, then try a multi-step draft task such as opening search and typing a query.

Keys last until you quit by default. When system encryption is available, you can choose to remember the key. Applying a new connection replaces any saved one. [Launch-time environment variables](../.env.example)

**Privacy & macOS Accessibility (AX):** Vision tasks send screenshots, commands, partial transcripts and recent actions to your chosen provider. With DeepSeek early location enabled, opening the mic sends one screenshot before speech. On macOS in **Single** vision mode, opting into **Share visible control metadata (Accessibility)** for the current session also sends visible control names, parent context, roles, states and normalized geometry within the active workspace (source / next release supports streaming AX in Single vision mode; **Dual + AX** is not yet available). Input values and password fields stay local. Turning the toggle off, changing scope/model/connection, or setting `SKYDIVE_AX_TREE=0` stops AX collection.

### Choose Single or Dual and approval tier

Start with **Single** (one vision model plans each step) or switch to **Dual** (by default, **Valen 4B** independently checks intent, click location on an unmarked screenshot, risk and visible outcome; a disagreement blocks the click, and extra requests can add latency and cost).

**Approval tiers (`askPolicy`, source / next release):**

| Tier | Behavior |
| --- | --- |
| **Ask every time** (`always`) | Prompts for explicit confirmation on every real click, drag, text entry and key press. Disables automatic countdown and grouped approvals. |
| **Smart (Recommended)** (`smart`) | Automatically runs low-risk steps with verified control evidence. In **Dual** mode, requires independent location agreement on an unmarked screenshot plus an explicit low-risk verdict (click approval never carries over to text entry). Reviewer failures never downgrade to Single auto-click. |
| **Turbo (this session only)** (`turbo`) | **Single mode only** (disabled in Dual mode) and never persisted (cleared on scope change, exit or restart). Accelerates verified continuous editing, navigation and non-sensitive drags while still verifying scope and focus step by step. Sending messages still requires confirmation every time. |

**Non-waivable safety floor (all three tiers):** Send, delete, payment, publish, authorization, terminals, password/sensitive controls, protected regions, dangerous shortcuts and multiline text input always stop for explicit human confirmation.

*(In published **v0.6.1** installers, clicks require confirmation and **Group keyboard approvals** is an opt-in toggle under **Speech and action options** for typed requests.)*

For custom Dual verifiers (`SKYDIVE_DUAL_DECIDER=jev` with `TYPESAFE_API_KEY`, `SKYDIVE_DUAL_DECIDER=decisions`, or `SKYDIVE_DUAL_DECIDER=planner`), see [Decision providers](performance.md#decision-providers). During a task, say “Revise: keep the title but use the evening slot” to invalidate pending actions and replan from the current screen.

<details>
<summary>Optional goal checks for DeepSeek Flash text mode</summary>

Under **Custom endpoint**, **Responses** keeps the OCR text route for `deepseek-v4.1-flash` and its four-digit suffix variants. Choose **Chat Completions** for image input with a compatible deployment.

When goal checks are enabled, the app verifies favorite, unfavorite and reset actions locally on the practice canvas, and evaluates other tasks against current OCR text or canvas state while the planner prepares the next step. Checks are off by default and use Valen unless `SKYDIVE_GOAL_DECIDER=jev` and `TYPESAFE_API_KEY` are configured.

</details>

## 4. Speech, offline TTS, Gemini Live and tray controls

### Local English and Mandarin speech

From Welcome, choose **Set up speech → Download · 134 MB**. The app verifies the SHA-256 digest before extracting. Click **Test mic**, allow access and speak (volume is checked locally and stops after six seconds). Audio stays local. Skip speech setup if you prefer typing.

- **Background speech warmup (source / next release):** Once the speech pack is installed, the ready screen can preload the local recognizer without opening the microphone or recording PCM. Turn it off in Settings or set `SKYDIVE_SPEECH_WARMUP=0`.
- **Local offline voice playback / TTS (source / next release, off by default):** Automatically selects an available local offline system voice (macOS `say`, Windows SAPI, Linux `spd-say` or `espeak-ng`). Stops immediately when you speak (in Headphone mode), press a key or press **Esc**. Speaker echo protection pauses mic input during playback to prevent self-triggering; passwords and full screens are never read aloud.

### Optional Gemini Live (source / next release, off by default)

Gemini Live is off by default and requires a `GEMINI_API_KEY` (default `GEMINI_LIVE_MODEL=gemini-live-1`) plus separate explicit opt-ins for real-time voice and screen-region sharing (real-time audio/video API fees apply). Without screen sharing enabled, Live stays conversational and executes no desktop actions. When screen sharing is enabled, candidate desktop actions still route through Open Skydive's session verification and approval pipeline and do not bypass Dual verification.

### Optional tray residency and push-to-talk (source / next release, off by default)

Optional tray residency, **Start silently at login** (macOS and Windows only; hidden on Linux) and in-panel push-to-talk (PTT) are off by default. Hiding Open Skydive to the tray stops the microphone, screen capture, Gemini Live, offline TTS and MCP desktop screen access before hiding; reopening never resumes an unfinished action.

<a id="demos"></a>

## 5. Repeat the voice demos

[View the timestamped commands and action counts](examples/voice-commands.md). For the first two recordings, use the [current source](../README.md#build), English menus and Tesseract with English data. Select the app as in section 2. Under **Speech and action options**, enable **Find labels with local OCR** and turn off **Guide only**. Drag the bar to the bottom right and start the microphone. Check each target before approval and let each command finish.

**[Edit a PPTX](media/impress-voice.mp4?raw=true)**　Open a copy of the [original deck](examples/Studio.pptx?raw=true) in LibreOffice Impress. Focus the first slide.

1. Say `Press tab, then press enter, then select all`. With the title selected, say `Type chasing light, then page down`.
2. Use **Slide → Move → Slide Down** to put the hiker after the lake. Check the highlighted item as menu order varies by version.
3. Edit the remaining titles, save and start the slide show from the beginning. Say `Page down` to advance. Compare with the [saved presentation](examples/Chasing-light.pptx?raw=true).

**[Export a JupyterLab report](media/jupyter-voice.mp4?raw=true)**　Download [Study.ipynb](examples/Study.ipynb?raw=true) into an empty directory. Use pandas and Matplotlib. The recording uses `Stocks.csv` from Matplotlib 3.10.1.

1. The download includes the helpers in the first code cell. Expand and review it, then run it if you trust the code. Click the left margin of cell `# 01`.
2. Say `Press up then press enter then select all`, followed by `Type market review, then click run, then press down, then press enter`.
3. Say `Click Run, then click Run Selected Cell` to load the data. In the empty cell, say `Press enter, then type prices, then click run, then press down, then press enter`. Check that the variable is lowercase `prices`.
4. Run the remaining cells one at a time. Look for two charts and **Saved**. Open `Report.html` and compare it with the [recorded export](examples/Report.html?raw=true).

**[Calculate averages in LibreOffice Calc](media/calc-averages.mp4?raw=true)**　Choose DeepSeek in Single mode. Open the [workbook](examples/browser-timings.xlsx?raw=true) and select **B12**. The recording uses three Mandarin requests. In English, try `Calculate the average time for Single in the selected cell`, `Press Right once and finish the task`, then `Calculate the average time for Dual in the selected cell`. Check that **C12** is selected before the last request. Look for `=AVERAGE(B6:B11)` and `=AVERAGE(C6:C11)`. For [these 12 trials](benchmarks/native-browser.json), the averages are **5665.33** and **5650.67** ms.

## 6. Diagnostics, MCP and troubleshooting

Run the read-only environment check from a source checkout:

```sh
node tools/doctor.mjs --json
```

For connecting **Claude Code**, **Codex**, **Cursor** or **OpenCode** via MCP:

```sh
node desktop/mcp.mjs --status
node desktop/mcp.mjs --print-config claude
```

- Published **v0.6.0–v0.6.1** installers support the desktop bridge via explicit `SKYDIVE_MCP_PORT` and `SKYDIVE_MCP_TOKEN` environment variables only.
- Current source / upcoming releases add **Settings → Speech and action options → Allow local MCP auto-discovery** (off by default, writes private `bridge.json` readable by processes under the same OS user account) and the setup skill `skills/open-skydive/SKILL.md`. See [docs/mcp.md](mcp.md).

### Common issues

- **Window won't respond.** macOS requires **Accessibility** and **Screen Recording** under Privacy & Security. On Windows, target a non-elevated window. On Linux, **X11** (`libX11`, `libXtst`) is the verified full desktop control path; Wayland Portal (`xdg-desktop-portal` `RemoteDesktop` + `ScreenCast`, disable with `SKYDIVE_WAYLAND_PORTAL=0`, no XWayland fallback) and Linux x64 AppImage (`npm run package:linux -- --appimage`) are currently **pending real-machine verification** (only protocol simulation and package structure checks completed).
- **Connection fails or local model rejected.** Check network access, API key, quota and model permissions. Local Ollama / LM Studio models must pass the built-in blue-square vision probe (text-only models are rejected).
- **Codex account unavailable.** Verify `codex` CLI is installed (`codex-cli 0.172.0` verified on macOS; Windows/Linux pending verification) and signed in via **Sign in with Codex**. If read-only isolation cannot be verified, Open Skydive keeps the Codex entry blocked rather than running with external tools enabled.
- **Wrong target.** Narrow the selected working area while keeping nearby labels visible.
- **Speech download fails.** Downloads use GitHub directly by default. If slow, set `SKYDIVE_GITHUB_MIRRORS=auto` or [install offline](packaging.md#optional-speech-pack).
