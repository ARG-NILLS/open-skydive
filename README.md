<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/media/wordmark-dark.svg">
    <img src="docs/media/wordmark.svg" width="390" alt="Open Skydive">
  </picture>
</p>

<p align="center">
  <a href="https://github.com/Valen-Team/open-skydive/releases/latest"><img src="https://img.shields.io/github/v/release/Valen-Team/open-skydive?style=flat&amp;color=3964FE&amp;labelColor=1E232C" alt="Latest release"></a>
  <a href="#download"><img src="https://img.shields.io/badge/Platforms-macOS%20%7C%20Windows%20%7C%20Linux-3964FE?style=flat&amp;labelColor=1E232C" alt="macOS, Windows and Linux"></a>
  <a href="https://github.com/Valen-Team/open-skydive/actions/workflows/ci.yml"><img src="https://github.com/Valen-Team/open-skydive/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="https://discord.gg/TcVX8ks7bw"><img src="https://img.shields.io/badge/Discord-Join_the_chat-3964FE?style=flat&amp;logo=discord&amp;logoColor=white&amp;labelColor=1E232C" alt="Discord: join the chat"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-Apache_2.0-555555?style=flat&amp;labelColor=1E232C" alt="Apache 2.0"></a>
</p>

<p align="center"><b>Steer your real desktop by voice or text, with human control at every critical step.</b><br>Local speech recognition, blue virtual pointer aiming, evidence-checked approvals and instant takeover.</p>

<p align="center"><b>English</b> · <a href="README.zh-CN.md">简体中文</a>　<a href="#workflow">Workflow</a> · <a href="#download">Download</a> · <a href="#connections">Connections &amp; privacy</a> · <a href="#first-run">Offline practice</a> · <a href="#build">Run from source</a> · <a href="docs/getting-started.md">Setup guide</a> · <a href="#mcp">MCP</a></p>

<a id="product-demo"></a>
<p align="center">
  <img src="docs/media/open-skydive-demo-en.gif" width="840" alt="Navigate Chrome settings, turn on Rave mode, change two seats to three and move the mouse to take over">
  <br><a href="docs/media/open-skydive-demo-en.gif?raw=true">Open the 32-second GIF</a> · <a href="https://github.com/Valen-Team/open-skydive/releases/download/v0.6.0/open-skydive-demo-en.mp4"><b>Download the 80-second demo with sound</b></a> (MP4, 12 MB)
  <br><sub>Edited desktop footage with synthetic speech, automated approvals and a scripted poster edit.</sub>
</p>

<a id="workflow"></a>

## How a cross-app desktop workflow runs

Pick a display or crop a working area, then speak or type a task such as opening search in your browser, looking up a note and drafting a reply:

1. **Speak or type locally.** Local Sherpa-ONNX streaming recognition transcribes English or Mandarin on your machine (or type directly without downloading the 134 MB speech pack).
2. **Aim with a blue virtual pointer.** While planning and aiming, Open Skydive moves only a click-through blue virtual pointer on a transparent overlay. Real clicks briefly borrow your physical cursor and return it afterward—if you press a key, click or take over, Open Skydive yields immediately and does not pull the cursor back.
3. **Run verified low-risk steps, stop on high-impact actions.** Under the recommended **Smart** approval tier (`askPolicy: smart`), low-risk navigation and non-sensitive draft edits with verified control evidence run without prompting on every step. In **Dual** mode, Valen independently locates the target on an unmarked screenshot and must agree on both position and a low-risk verdict (click approval never carries over to text entry). Across all three tiers (**Ask every time**, **Smart**, and session-only **Turbo**, available in Single mode only), Open Skydive always stops for explicit confirmation before sending messages, deleting, paying, publishing, authorizing, typing into terminals or password fields, or submitting multiline text.
4. **Take over or stop at any time.** Press any key, click the mouse or press **Esc** once to interrupt the active task and stop listening/playback; press **Esc twice within one second** to exit desktop control. You can also opt into **Move mouse to take over** if you want pointer motion alone to pause execution.

> **Published v0.6.1 installer vs. current source branch:** Published **v0.6.1** installers include the offline practice canvas, local speech, OpenAI / DeepSeek / Anthropic / OpenRouter / manual Ollama & LM Studio / Custom endpoints, Single & Dual verification, macOS AX opt-in, grouped keyboard approvals, and explicit `SKYDIVE_MCP_PORT` + `SKYDIVE_MCP_TOKEN` bridge mode. The newer desktop capabilities documented below—three-tier `askPolicy`, blue virtual pointer borrow-return & multi-display selection, Gemini Vision & local model auto-discovery, Codex CLI account connection, speech warmup & offline TTS, opt-in MCP auto-discovery (`bridge.json`), optional Gemini Live, Linux Wayland Portal / AppImage packaging, and optional tray / push-to-talk—are available in the [source checkout](#build) and queued for the next desktop release.

## News

- **[v0.6.1](https://github.com/Valen-Team/open-skydive/releases/tag/v0.6.1)** · 2026-12-18 — Try the offline demo in one click. Set up speech, test your mic or connect a model from Welcome. Returning users with a model go straight to the floating bar.
- **[v0.6.0](https://github.com/Valen-Team/open-skydive/releases/tag/v0.6.0)** · 2026-12-17 — Connect a vision model from the start screen, open a URL directly, and opt into a single approval for consecutive keyboard input.
- **[v0.5.0](https://github.com/Valen-Team/open-skydive/releases/tag/v0.5.0)** · 2026-12-17 — You can pause or correct a target mid-command in Mandarin. Windows now handles high-DPI screenshots and input focus more reliably.
- **[v0.4.1 Preview](https://github.com/Valen-Team/open-skydive/releases/tag/v0.4.1)** · 2026-12-16 — Choose Single or Dual at startup, or open the offline practice canvas without an API key.
- **[v0.4.0](https://github.com/Valen-Team/open-skydive/releases/tag/v0.4.0)** · 2026-12-15 — Added Moon Beat, guided speech pack installation and a model connection test.

<a id="download"></a>

## Download

Install **Open Skydive 0.6.1** to start immediately with the offline practice canvas (no API key or desktop permissions needed), or [run from source](#build) to use the latest desktop workflow features before the next release.

| Platform | v0.6.1 Installer | Verification status and notes |
| --- | --- | --- |
| macOS · Apple silicon | [Download DMG](https://github.com/Valen-Team/open-skydive/releases/download/v0.6.1/Open-Skydive-0.6.1-mac-arm64.dmg) | Drag **Open Skydive** to **Applications**. Not notarized; see [macOS first-launch steps](docs/packaging.md#macos-first-launch). Requires Accessibility and Screen Recording permissions for desktop control. Streaming macOS AX is supported in **Single** vision mode (Dual + AX is not available). |
| Windows · x64 | [Download EXE](https://github.com/Valen-Team/open-skydive/releases/download/v0.6.1/Open-Skydive-0.6.1-windows-x64.exe) | Run the installer and open from Start. Unsigned installer may trigger SmartScreen. Use non-elevated target windows; native input is covered by automated simulated-event tests. |
| Linux · x64 (X11) | [Download DEB](https://github.com/Valen-Team/open-skydive/releases/download/v0.6.1/open-skydive_0.6.1_amd64.deb) | Verified full Linux desktop control path (`libX11`, `libXtst`). Portable `.tar.gz` is also available in the release assets. |
| Linux · x64 (Wayland / AppImage) | Source build (`npm run package:linux -- --appimage`) | **Pending real-machine verification.** Source includes an `xdg-desktop-portal` (`RemoteDesktop` + `ScreenCast`) backend without XWayland fallback (disables cursor borrow-return without global pointer sampling and disables keyboard injection without focus tracking; set `SKYDIVE_WAYLAND_PORTAL=0` to turn off) and an AppImage build flag. Only protocol simulation and package structure checks have run so far; use X11 for verified full Linux desktop control. |

[All 0.6.1 downloads](https://github.com/Valen-Team/open-skydive/releases/tag/v0.6.1) · [SHA-256 checksums](https://github.com/Valen-Team/open-skydive/releases/download/v0.6.1/SHA256SUMS.txt) · [Code signing policy](docs/packaging.md#code-signing-policy) · [Privacy policy](#privacy) · [Installation and troubleshooting](docs/packaging.md) · [Previous versions](https://github.com/Valen-Team/open-skydive/releases)

One-line terminal install for **v0.6.1** (verifies the release SHA-256 before installing):

```sh
# macOS (Apple silicon) or Linux (x64)
curl -fsSL https://raw.githubusercontent.com/Valen-Team/open-skydive/main/scripts/install.sh | sh

# macOS with Homebrew
brew tap valen-team/skydive https://github.com/Valen-Team/open-skydive
brew install --cask valen-team/skydive/open-skydive
```

```powershell
# Windows (64-bit PowerShell)
irm https://raw.githubusercontent.com/Valen-Team/open-skydive/main/scripts/install.ps1 | iex
```

<a id="connections"></a>
<a id="privacy"></a>

## Connections, privacy and boundaries

Open Skydive collects no telemetry and sends no data over the network unless you explicitly configure a model or start a network feature. Pasted keys are matched locally only—for ambiguous prefixes such as `sk-`, Open Skydive asks you to pick the target provider before sending any request.

| Connection | Availability | Requirements | Where screenshots and audio go | Dual verifier and cost notes |
| --- | --- | --- | --- | --- |
| **Offline canvas / Local commands** | v0.6.1 & source | None (optional 134 MB local speech pack) | Screenshots and audio stay on your device | No remote calls; free |
| **OpenAI** | v0.6.1 & source | `OPENAI_API_KEY` (`gpt-6.1-terra` default) | Screenshots, commands, transcript fragments and recent actions go to OpenAI; speech stays local | Optional Dual sends unmarked workspace screenshots + transcripts to Valen (or your `SKYDIVE_DUAL_DECIDER`); API fees apply |
| **DeepSeek** | v0.6.1 & source | `DEEPSEEK_API_KEY` (`deepseek-flash` default) | Same as above to DeepSeek; if early location is enabled, opening the mic sends one screenshot before speech | Same Dual options; API fees apply |
| **Gemini Vision** | Source / next release | `GEMINI_API_KEY`, `GEMINI_MODEL` (`gemini-2.5-flash` default) | Screenshots, commands, transcript fragments and recent actions go to `generativelanguage.googleapis.com`; speech stays local | Same Dual options; Google AI API fees apply |
| **Anthropic Claude** | v0.6.1 & source | `ANTHROPIC_API_KEY` (`claude-sonnet-4-5` default) | Screenshots and context go to Anthropic Messages API; speech stays local | Same Dual options; API fees apply |
| **OpenRouter** | v0.6.1 & source | `OPENROUTER_API_KEY` | Screenshots and context go to OpenRouter Chat Completions; speech stays local | Same Dual options; API fees apply |
| **Local Ollama / LM Studio** | Manual in v0.6.1; auto-discovery in source | Local server on `127.0.0.1:11434` (Ollama) or `127.0.0.1:1234` (LM Studio) with a vision model (tested with a built-in blue-square image) | **Pure local Single:** screenshots and speech stay on-device and never fall back to cloud | Turning on remote Dual explicitly discloses the verifier endpoint before sharing; no API fees in pure local mode |
| **Codex account** | Source / next release | Installed official Codex CLI signed in via official flow (**verified on macOS with `codex-cli 0.172.0`**; Windows/Linux CLI pending verification) | Runs local `codex app-server` over stdio in an isolated read-only session (all external tools, MCP, web search and history persistence disabled; initial release keeps streaming preview and AX off); screenshots go to your Codex account backend; speech stays local | Same Dual options; uses your Codex account quota (no API key entered) |
| **Gemini Live** | Source / next release (off by default) | `GEMINI_API_KEY` (`GEMINI_LIVE_MODEL=gemini-live-1` default) + explicit opt-in for voice and separate opt-in for screen region | Live audio streams to Gemini Live; screenshots of the shared region are sent only when screen sharing is separately turned on | Without screen sharing, Live stays conversational and executes no desktop actions; candidate actions go through session verification and do not bypass Dual; real-time audio/video API fees apply |
| **Custom endpoint** | v0.6.1 & source | Base URL (`HTTPS` on public hosts; `HTTP` allowed only on localhost/private IP), Model ID, optional API key | Screenshots and context go to your configured endpoint (Responses or Chat Completions) | Same Dual options; billed by your endpoint |

**Key safety, focus and stop rules:**
- **Who reviews Dual clicks:** Hosted Valen 4B by default (unmarked screenshot + transcript), or configure `SKYDIVE_DUAL_DECIDER` (`planner`, `decisions`, `jev`). See [Decision providers](docs/performance.md#decision-providers).
- **Cursor and window focus:** Planning and aiming move only the transparent blue virtual pointer. Real clicks briefly borrow and return the physical cursor; drags, scrolls, clicks and text entry can focus the target window, and keystrokes always go to the focused window.
- **Speech warmup & offline TTS (source / next release):** Once the local speech pack is installed, the ready screen can preload the recognizer without opening the microphone or recording PCM (disable in Settings or with `SKYDIVE_SPEECH_WARMUP=0`). Optional local offline TTS (`say` on macOS, SAPI on Windows, `spd-say` / `espeak-ng` on Linux) is off by default, stops immediately when you speak or press **Esc**, includes speaker echo protection, and never reads passwords or full screens.
- **Tray & push-to-talk (source / next release):** Optional tray residency, **Start silently at login** (macOS and Windows only; hidden on Linux) and in-panel push-to-talk are off by default. Hiding to the tray stops the microphone, screen capture, Gemini Live, TTS and MCP desktop screen access before hiding.
- **Instant stop:** Press **Esc** once to interrupt the task and stop mic/playback; press **Esc** twice within a second to exit desktop control.

[Privacy policy](https://valen-team.github.io/open-skydive/start/models-and-privacy/#privacy-policy) · [Setup and troubleshooting](docs/getting-started.md) · [Environment variables](.env.example)

<a id="first-run"></a>

## Try the offline practice canvas in a minute

No API key, account or desktop permissions needed. Click **Try the demo** in the app, open the [online canvas](https://valen-team.github.io/open-skydive/demo/), or download the [standalone HTML](https://github.com/Valen-Team/open-skydive/releases/download/v0.6.1/open-skydive.html).

1. **Poster.** Open **♫ Moon Beat → Poster**, paste the line below and press **Enter**:

   ```text
   Make the poster butter yellow, change the date to August 24 and put the sticker on the record
   ```

   Check for the yellow background, **08.24** and the sticker on the record. **Export** saves an editable `.excalidraw` poster.
2. **Seats.** Open **Seats**, enter `Two seats near the front`, then `Three seats in row C` and check that the selection moves from **A4–A5** to **C4–C6**.

<a id="local"></a>

### Control a browser page with zero API key

1. Download the [field guide](docs/field-guide.html?raw=true) and open it in a browser. In Open Skydive, choose **Control desktop → Select area** and drag around the page.
2. Choose **Local commands**, turn off **Guide only** and click **Enable desktop**.
3. Focus the browser window, enter `find then type "Sunset Ridge"` in the floating bar, press Enter and approve each step. Look for the departure time **17:40**.

<a id="build"></a>

## Run from source (includes upcoming release features)

Requires a graphical desktop, **Node.js 22.12+** and npm.

```sh
git clone https://github.com/Valen-Team/open-skydive.git
cd open-skydive
npm ci
npx install-electron
npm start
```

Check local permissions, speech, TTS and display backend readiness without capturing the screen or printing secrets:

```sh
node tools/doctor.mjs --json
```

<a id="mcp"></a>

## MCP & coding agents

Connect **Claude Code**, **Codex**, **Cursor** or **OpenCode** via the zero-dependency stdio MCP server (`desktop/mcp.mjs`, requires Node.js 22.12+ from a source checkout).

```sh
# Read-only status check (never captures the screen or prints tokens)
node desktop/mcp.mjs --status

# Print client setup snippet or command
node desktop/mcp.mjs --print-config claude
node desktop/mcp.mjs --print-config codex
node desktop/mcp.mjs --print-config cursor
node desktop/mcp.mjs --print-config opencode
```

- **Published v0.6.0–v0.6.1 installers:** Support the desktop bridge via explicit `SKYDIVE_MCP_PORT` and `SKYDIVE_MCP_TOKEN` environment variables only.
- **Current source / upcoming release:** Adds opt-in **Settings → Speech and action options → Allow local MCP auto-discovery** (off by default; writes `bridge.json` with `0700`/`0600` permissions on POSIX or current-user ACL on Windows; readable by other processes under the same OS user account) and an agent setup skill at `skills/open-skydive/SKILL.md`.
- `skydive_act` runs in dry-run (`live: false`) by default and respects Guide-only mode, desktop approval gates, shared-region limits and pointer takeover.

- [MCP setup & permissions guide](docs/mcp.md) · [Testing](docs/testing.md) · [Performance](docs/performance.md) · [Build installers](docs/packaging.md#build-from-source)
- [Documentation](https://valen-team.github.io/open-skydive/) · [Hugging Face](https://huggingface.co/spaces/Valen-Team/Open-Skydive) · [Valen-Decision](https://github.com/Valen-Team/Valen) · [Roller](https://github.com/Valen-Team/Roller)

Open Skydive is an independent, open-source alternative to [OpenAI Skydive](https://openai.com/index/meet-skydive/) by [Valen Team](https://github.com/Valen-Team). It has no affiliation with OpenAI. [Technical observations](docs/observations.md) · [Apache 2.0 license](LICENSE)

## Community

### Join Discord and WeChat

Join the [Valen Team Discord](https://discord.gg/TcVX8ks7bw) or scan the code below to join the **Open Skydive WeChat group**. Share a desktop task you completed by voice, trade tips or tell us what you’d like to see next.

<p align="center">
  <a href="docs/media/wechat-group.png"><img src="docs/media/wechat-group-compact.svg" width="172" height="172" alt="Scan with WeChat to join the Open Skydive group"></a>
  <br><sub>Scan before December 22, 2026. If the code has expired, please let us know in <a href="https://github.com/Valen-Team/open-skydive/issues">Issues</a>.</sub>
</p>

### Contributors

Thanks to everyone who writes code, improves the docs and tests desktop workflows. [View all contributors](https://github.com/Valen-Team/open-skydive/graphs/contributors)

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
