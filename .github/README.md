[![GitHub release](https://img.shields.io/github/v/release/kannagi0303/yt-dlp-gui-v2)](https://github.com/kannagi0303/yt-dlp-gui-v2/releases/latest)
[![GitHub downloads](https://img.shields.io/github/downloads/kannagi0303/yt-dlp-gui-v2/total?cacheSeconds=3600)](https://github.com/kannagi0303/yt-dlp-gui-v2/releases)
[![License](https://img.shields.io/github/license/kannagi0303/yt-dlp-gui-v2)](../LICENSE.txt)

# yt-dlp-gui

A graphical frontend for media downloaders.

<img src="./screenshot01.png" width="633" alt="yt-dlp-gui screenshot">

### Overview

- Newly rebuilt version of [yt-dlp-gui](https://github.com/kannagi0303/yt-dlp-gui).
- Windows portable application. No app installation needed.
- Install required tools in the app: [yt-dlp](https://github.com/yt-dlp/yt-dlp), [FFmpeg](https://ffmpeg.org/), and [Deno](https://deno.com/) for YouTube.
- Localized interface.

### Installation

#### Main app

1. Download `yt-dlp-gui.exe` from [Releases](https://github.com/kannagi0303/yt-dlp-gui-v2/releases/latest).
2. Run `yt-dlp-gui.exe`.

#### Browser extension

1. Choose which executable will handle the extension:
   - **Desktop GUI**. Run `yt-dlp-gui.exe` and enable **Native Messaging** in **Options**.
   - **Standalone Host**. For releases that include `yt-dlp-host.exe`, place it in a portable folder and run it once to register it. If you also use the GUI, keep both executables in the same folder to share settings and tools.
2. Extract `extension.zip` to a folder you will keep. Open `chrome://extensions` in Chrome or Brave, or `edge://extensions` in Edge.
3. Turn on **Developer mode**, click **Load unpacked**, and select the folder containing `manifest.json`. For a source checkout, select `extension/chromium`.

If another desktop installation already handles the extension, disable Native Messaging there before registering a Host from a different folder.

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
