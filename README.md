<p align="center"><img src="editor/icon.png" width="82" alt=""></p>

<h1 align="center">Anime Chat Studio</h1>
<p align="center"><b>把一段聊天记录变成有节奏的二维动画。</b><br>
Windows x64 · 本地编辑 · MP4 / 透明 ProRes 4444 · <a href="README.en.md">English</a></p>

![聊天气泡依次展开，角色头像与连线同步进入](docs/assets/demo.gif)

**[下载 Windows 便携版 v1.0.0](https://github.com/IKAI1126/anime-chat-studio/releases/download/v1.0.0/Anime-Chat-Studio-v1.0.0-win-x64.zip)**　[快速入门](docs/Windows.md)　[使用手册](docs/Guide.md)　[全部发行文件与校验值](https://github.com/IKAI1126/anime-chat-studio/releases/tag/v1.0.0)

输入聊天记录，自动生成具有日系二维动画质感的聊天视频。支持自定义角色、动态背景、多镜头编辑和透明视频导出。适合剧情短片、聊天故事和剪辑包装。

## 同一段对话，两种镜头

| 手持手机 | 场景叠加 |
|---|---|
| ![手持](docs/assets/phone.png) | ![叠加](docs/assets/overlay.png) |
| 三种手型，手机内外背景独立可换。[看样片](https://github.com/IKAI1126/anime-chat-studio/releases/download/v1.0.0/Handheld-v2.mp4) | 保留原画构图，可单独导出透明对话。[看样片](https://github.com/IKAI1126/anime-chat-studio/releases/download/v1.0.0/Evening.mp4) |

## 试做一段对话

![实际编辑器，左侧对白、中间预览、右侧参数、底部时间线](docs/assets/editor.png)

1. 完整解压便携版，双击 **Anime Chat Studio.exe**。无需事先安装 Node.js。首次导出需要联网下载渲染组件。
2. 点「粘贴导入」，粘贴下面三行。点「添加消息」可在弹窗里选角色，继续写下一句。
3. 选一个背景，在时间线上拖动消息右边缘调节阅读时间。空格播放，方向键逐帧查看。
4. 发短视频选 MP4。要在剪辑软件里换背景，选透明 MOV。可切换横屏、竖屏、方形或自定尺寸，支持 24 / 30 / 60 fps。

```text
小明：今天晚上有空吗？
小王：怎么突然这么问？
我：那就晚上七点见。
```

### 给每个人一个表情

<img src="docs/assets/avatars.png" alt="16 个原创头像" width="330">

可上传透明 PNG，也可以输入“蓝色星星、开心的熊猫”，用内置的矢量轮廓、眼神和额纹生成变体。主角使用右侧反色气泡，头像自动隐藏。

## 工作原理

- **从文字到帧**。解析中英文冒号和续行，按字素分段、用浏览器实际字体测宽。长文分页，阅读时间根据字数计算，动作和提示音按帧调度。
- **从预览到成片**。React + TypeScript 编辑器与 Remotion 渲染器共用镜头计划。手机、手和聊天共享投影，背景可以单独移除。Electron 提供桌面窗口，本机 Node 服务管理素材与导出任务。
- **AI 辅助创作**。编辑器的分词、计时、头像组合均在本地运行，无需 API 密钥。可在支持项目技能的 Codex 会话调用 [$chat-avatar](.agents/skills/chat-avatar/SKILL.md) 绘制新头像，或让 Agent 写好 JSON 后调用 CLI。外部模型服务独立使用。

[产品案例与设计取舍](docs/Case-study.md) · [镜头研究和抽帧记录](references/analysis.md) · [验证记录](docs/QA.md)

## 源码启动与批量导出

Windows x64，推荐 Node.js 24 和 Noto Sans SC。首次安装需要联网。中文字体缺失时请先安装字体，重新启动后核对排版。

```powershell
git clone https://github.com/IKAI1126/anime-chat-studio.git
cd anime-chat-studio
npm.cmd ci
npm.cmd run desktop
```

也可运行 `npm.cmd start`，然后在浏览器打开 http://127.0.0.1:3210 。开发用 Remotion Studio 通过 `npm.cmd run preview` 打开。

```powershell
npm.cmd run render -- data/chat.json output/phone.mp4 --phone
npm.cmd run render -- data/chat.json output/overlay.mov --overlay
```

输入可用 [示例 JSON](data/chat.json)、编辑器导出的项目或 UTF-8 TXT。输出路径已存在时会拒绝覆盖。首镜头在顶层 messages 和 settings，后续镜头放入 shots 数组，全片共用首镜头尺寸与帧率。CLI 的模式参数只覆盖首镜头。

## 常见问题

**素材是否上传云端？** 编辑器在本机保存用户项目与素材。便携版数据位于 `%LOCALAPPDATA%\AnimeChatStudio`，源码版数据在项目根目录。迁移请同时复制 workspace 和 public/uploads，JSON 只保存相对路径。

**首次导出下载失败？** 检查到 Remotion 下载站的网络连接、解压目录写权限和剩余空间，再点重试。便携版未签名，建议核对 Release 的 SHA-256。Windows 以外的系统不在本版支持范围。

**为什么透明层是黑底？** MP4 无透明通道。请选择 MOV 并在剪辑软件中叠到另一段画面上验证。手机屏幕可独立设为透明。

## 参与项目

欢迎提交带有复现步骤的 [Issue](https://github.com/IKAI1126/anime-chat-studio/issues)。请用虚构台词复现，别上传私人聊天或未获授权素材。

[贡献指南](CONTRIBUTING.md) · [更新记录](CHANGELOG.md) · [MIT 许可](LICENSE) · [素材与依赖许可](THIRD_PARTY.md)

项目独立开发，动画研究仅用于理解镜头设计。Remotion 有独立许可，使用前请核对适用条件。
