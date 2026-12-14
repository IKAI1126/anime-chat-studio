# Anime Chat Studio

[简体中文](README.md) · [Windows x64 portable download](https://github.com/IKAI1126/anime-chat-studio/releases/download/v1.0.0/Anime-Chat-Studio-v1.0.0-win-x64.zip) · [Releases](https://github.com/IKAI1126/anime-chat-studio/releases)

Turn a text conversation into an animated chat sequence. Place the messages on a handheld phone or composite them over your own footage. The editor UI is in Simplified Chinese.

![Preview](docs/assets/demo.gif)

## Quick start

Extract the complete ZIP into a writable folder and run **Anime Chat Studio.exe**. No system Node.js install is needed. The first export downloads the rendering browser. Check the release checksum before running an unsigned executable.

1. Choose 粘贴导入 (paste), enter one `Name: message` per line and choose 替换消息 (replace). Continue a message on a line without a sender. Add messages by clicking 添加消息 and selecting an actor.
2. Assign the main character, edit avatars and choose a background. Select 手持手机 for handheld mode or 场景叠加 for overlay mode.
3. Press Space to play. Drag the right edge of a message to change its duration. Select 导出视频 to export H.264 MP4 or transparent ProRes 4444 MOV.
4. Back up workspace and public/uploads under `%LOCALAPPDATA%\AnimeChatStudio`. JSON files only contain media references.

![Editor](docs/assets/editor.png)

## Build and CLI

On Windows x64 with Node 24, run `npm ci`, then `npm run desktop` or `npm start` and visit http://127.0.0.1:3210 . Install Noto Sans SC for the example text.

```powershell
npm.cmd run render -- data/chat.json output/phone.mp4 --phone
npm.cmd run render -- data/chat.json output/overlay.mov --overlay
npm.cmd run check
npm.cmd test
npm.cmd run test:editor
```

React and Remotion share the same frame-based plan, measured text layout, message timing and audio cues. The local avatar tool combines vector parts using keywords. A separate [Codex skill](.agents/skills/chat-avatar/SKILL.md) supports authoring additional artwork. The editor does not require a model API key.

[Contribute](CONTRIBUTING.md) · [MIT for original code](LICENSE) · [Third-party and artwork terms](THIRD_PARTY.md). Remotion has its own license.
