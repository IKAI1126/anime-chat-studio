# Anime Chat Studio

用户已通过叠加模式和第二版手持近景。已交付编辑器，继续维护时保留两个模式、中性手样片、原始 data/chat.json 和所有用户文件。详见 README.md 与 references/analysis.md。

## 本地编辑器

- 双击启动编辑器.cmd，或 npm.cmd start 后打开 http://127.0.0.1:3210。node scripts/start.cjs --web 打开网页。scripts/desktop.cjs 启动 Electron，禁用 Node 集成。scripts/server.mjs 在本机托管前端、按范围读取媒体、保存项目和预设、接收上传、调用 FFprobe，并用独立进程导出。node 脚本只清理拥有的临时文件。此机 Windows Node 24 的 rmSync 配合 force 删除不存在的中文路径曾导致进程退出，文件请先判存在再 unlinkSync。
- editor/main.tsx 管理项目历史、自动保存和 Player。Library.tsx 管消息、角色与素材，Inspector.tsx 管参数，Timeline.tsx 管跨镜头的帧坐标和拖动，Dialogs.tsx 管导出与项目。更新这些文件后 npm.cmd run build 并刷新页面。改服务端后重启相应本地服务。用户数据位于 workspace 与 public/uploads，均不提交。
- sequencePlan 叠加每个镜头时长，第一镜头提供全局分辨率和帧率。Shot 负责不同画幅的参考坐标换算，独立渲染环境，文字与手持图层一起运动。手机屏幕与外层环境可独立为空。手部模板位于 Handset.tsx，头像位于 Artwork.tsx 与 Masks.tsx。新增头像遵循 .agents/skills/chat-avatar/SKILL.md。
- npm.cmd run check、npm.cmd test、npm.cmd run test:editor。后者在 3211 端口的 .work/test-3211 使用独立项目测试拖动、分镜、定制头像、视频、音乐、取消、两种导出及恢复。测试自动准备无头浏览器，使用内置图片生成短视频。便携包在 Windows 使用 npm.cmd run portable 生成，主程序位于 resources/app。

## 结构

- src/index.ts 注册 Root.tsx 的 Phone 和 Chat。calculateMetadata 和 Chat 共用 story.ts 的排版时间表。测量发生在浏览器，依赖真实本地字体，迁移环境要核对中日韩和 emoji 字形。不要把浏览器测量换成按字符串长度估算。
- Phone.tsx 在 1000×2100 的局部屏幕中合成内容。Handset.tsx 提供 SVG 分层，pose.ts 对手、机身、聊天应用同一投影。屏幕留出拇指范围，勿仅旋转文字。手机模式配置在 data/phone.json，CLI 加 --phone，透明 MOV 仅移除外部环境。回归抽帧用 ./scripts/inspect.ps1 -Movie output/Handheld-v2.mp4 -Dest output/phone-v2 -Phone。
- data/chat.json 为固定验收用例，data/preset.json 仅存设置。自然语言解析入口 parseChat。素材只用 public 相对路径。data 与 UI 不要耦合。
- story.ts 输出每页 start、hold、x/y、气泡宽高、全列停靠位和总帧数。每六行分页。同一页按字素计时，首次入页触发提示音。scripts/check.ts 用等宽测量桩做逻辑回归，需另查实际渲染。
- Chat.tsx 分为 Plate、Stack 和 Foley。折线在消息下层，头像、气泡、字和外挑标点按先后帧进入。旧消息向上出画。Artwork.tsx 绘制双色折线和原创 SVG 图形。所有动画依赖帧号，不引入随机数、CSS 过渡或墙钟计时。
- scripts/tones.mjs 可再合成 public 的五个原创短音。scripts/render.ts 通过 Remotion bundle / selectComposition / renderMedia 生成测试视频。CHAT_TEST=1 仅用于自动测试。当前为本地可信文件，接入网页上传时要校验路径、文件类型和资源上限。
- Windows 用 npm.cmd run check 和 npm.cmd test，命令行见 README.md。scripts/inspect.ps1 用项目内 FFmpeg 解码，只适用于本轮 30 fps 默认样片。出片后复查关键帧、连续帧、音轨和 Alpha。保留旧片，指定新路径。

## 美术与待办

手持模式参考电视动画第 14 话的手机近景，采用独立环境 public/table.png 和原创中性手。场景叠加参考第 15 话，人物留在左半，右侧气泡带轻微倾角与错落边框，主角反色。不得引入游戏画面、HUD、菜单、3D 模型或原番资产。public/cafe.png 是为本项目生成的原创静态场景，只有镜头运动。

当前没有可用的原片连续帧。若用户提供视频，优先在 references 中抽帧核验，逐项替换试演参数。不要把试演值说成原片实测。不要提交用户视频。本地定制头像采用有限关键词和矢量组合，额外造型由项目技能扩充。多镜头采用顺序拼接，背景音乐按镜头循环。
