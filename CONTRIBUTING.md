# 参与 Anime Chat Studio

从 main 创建分支，提供一个可以复现的问题或用户场景。提交尽量聚焦单个改动。

在 Windows x64 和 Node.js 24 下执行以下检查。

```powershell
npm.cmd ci
npm.cmd run check
npm.cmd test
npm.cmd run build
npm.cmd run test:editor
```

端到端测试占用 3211 端口，自动准备 Remotion 浏览器，使用 FFmpeg 和内置图片生成视频测试素材。桌面端用 npm.cmd run desktop；图标变更后执行 node scripts/icons.mjs。发行维护者可运行 npm.cmd run portable，在系统临时目录单独装包并创建 output 下的 ZIP。请在干净、可信的工作区打包，核查所有文件与第三方条款。

- 改动排版时保留字素、实测字体宽度和逐帧确定性。用中英日混排、emoji、长句和连续发言测试。
- 改动交互时附带测试与效果截图。不要提交个人项目、截图中的真实聊天、平台令牌或未授权图像。
- 如果包含第三方代码、字体或媒体，请说明作者、原始链接和适用许可。
