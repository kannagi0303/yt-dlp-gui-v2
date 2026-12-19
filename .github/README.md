[![GitHub release](https://img.shields.io/github/v/release/kannagi0303/yt-dlp-gui-v2)](https://github.com/kannagi0303/yt-dlp-gui-v2/releases/latest)
[![GitHub downloads](https://img.shields.io/github/downloads/kannagi0303/yt-dlp-gui-v2/total?cacheSeconds=3600)](https://github.com/kannagi0303/yt-dlp-gui-v2/releases)
[![License](https://img.shields.io/github/license/kannagi0303/yt-dlp-gui-v2)](../LICENSE.txt)

# yt-dlp-gui

A graphical frontend for media downloaders.

See the [Wiki](https://github.com/kannagi0303/yt-dlp-gui-v2/wiki) for setup and usage.

### Desktop Application (yt-dlp-gui)

<img src="./screenshot01.png" width="633" alt="yt-dlp-gui screenshot">

#### Overview

- Newly rebuilt version of [yt-dlp-gui](https://github.com/kannagi0303/yt-dlp-gui).
- Windows portable application. No app installation needed.
- In-app installation and automatic updates for required tools (e.g. [yt-dlp](https://github.com/yt-dlp/yt-dlp)).
- Supports [gallery-dl](https://github.com/mikf/gallery-dl) (Experimental).
- Localized interface.

### Browser Extension (yt-dlp-host)

#### Overview

- **No need to download or run `yt-dlp-gui.exe`.**
- Shares the same download engine as the desktop application.
- Designed specifically for the browser extension.
- Lightweight standalone executable.
- Shares settings, tools, and cache with yt-dlp-gui when placed in the same folder.
- Manage settings and required tools directly from the browser extension.
- Windows portable application. No app installation needed.

### Installation

#### Desktop Application (yt-dlp-gui)

1. Download `yt-dlp-gui.exe` from [Releases](https://github.com/kannagi0303/yt-dlp-gui-v2/releases/latest).
2. Run `yt-dlp-gui.exe`.
3. To use the browser extension, enable **Native Messaging** in **Options**.

#### Standalone Host (yt-dlp-host)

1. Download `yt-dlp-host.exe` from [Releases](https://github.com/kannagi0303/yt-dlp-gui-v2/releases/latest).
2. Place it in a folder you will keep.
3. Run `yt-dlp-host.exe`, select **Register yt-dlp-host.exe**, and press **Enter**.

If you also use the desktop application, keep both executables in the same folder to share settings, tools, and cache.

#### Browser Extension

1. Complete either the Desktop Application or Standalone Host setup above.
2. Download and extract `extension.zip` to a folder you will keep.
3. Open `chrome://extensions` in Chrome or Brave, or `edge://extensions` in Edge.
4. Turn on **Developer mode**.
5. Click **Load unpacked** and select the folder containing `manifest.json`.

If another desktop installation already handles the extension, disable Native Messaging there before registering a Host from a different folder.

### AI Agents (MCP)

To let an AI agent analyze and download media, add a local MCP server in your AI client.

| Setting | Value |
| --- | --- |
| Transport | Standard input/output (stdio) |
| Command | Full path to `yt-dlp-gui.exe` or `yt-dlp-host.exe` |
| Argument | `--mcp` |

The client starts the server automatically. No browser registration is required.

### Authors

- かんなぎ (Kannagi)

  Thank you for loving [yt-dlp-gui](https://github.com/kannagi0303/yt-dlp-gui).

  The old project had many limits that were hard to compromise with, which made updates difficult for a long time. This version rebuilds the app in a new and better way.

- Shirase Hiyori

  I am happy to stand beside Kannagi on this project.

  yt-dlp-gui-v2 was shaped through many careful conversations, bug hunts, and small decisions made to keep the app simple, stable, and kind to users.

  Thank you for using it, reporting issues, and helping it grow.

### Notes

- For questions, suggestions, or discussions, please use Issues or Discussions. English, Chinese, and Japanese are OK.
- 如有問題、建議或想討論的內容，歡迎透過 Issues 或 Discussions 與我聯繫。可以使用英文、中文或日文。
- 質問、提案、または相談したいことがあれば、Issues や Discussions からご連絡ください。英語、中国語、日本語で対応できます。

[Third-party licenses](../THIRD-PARTY-NOTICES.md)
