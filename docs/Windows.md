# Anime Chat Studio · Windows 快速入门

1. 下载 Anime-Chat-Studio-v1.0.0-win-x64.zip，完整解压到可写目录。建议使用短路径，如 D:\AnimeChat。不要在压缩包内直接运行。
2. 双击 Anime Chat Studio.exe。解压目录中的 DLL、resources 和 locales 都要保留。发行包未购买代码签名，建议从项目 Release 下载并核对 SHA256SUMS.txt。
3. 点击项目名 → 另存副本。在左侧粘贴多行“姓名：台词”，点击替换消息。点击「添加消息」时先点选角色，再直接输入文字。
4. 在「角色」选择主角、头像或上传自己的图片。点击「手持手机 / 场景叠加」，从右侧选择手型与背景。空格播放，方向键逐帧，拖动时间线片段的右边缘调停留。
5. 右上角点击「导出视频」。普通成片选 MP4，剪辑合成选透明 MOV。第一次导出需要联网准备渲染组件，失败后检查网络和硬盘空间，点重试。完成后点输出路径打开文件夹。

## 保存与升级

便携版把项目、预设、上传素材、成片和日志分别保存在 %LOCALAPPDATA%\AnimeChatStudio 下的 workspace、public\uploads、output 和 service.log。先关闭旧版并等导出完成，备份该目录，再解压新版。迁移源码版时，把原 workspace 和 public\uploads 复制到对应目录。JSON 不内嵌素材。

需要 Windows x64、可用的中文字体和本机 3212 端口。请只使用可信项目和素材。视频优先选 H.264 MP4，单个上传文件最大 512 MB。双击无响应时检查 service.log，并确认完整解压、路径可写及旧版已退出。源码版另用 3210 端口。
