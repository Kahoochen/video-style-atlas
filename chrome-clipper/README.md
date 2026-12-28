# MotionClipper · 跨平台视频片段截取插件

复刻并升级自光郡《我找到了AI做动效最优雅的解法》里的「片段」悬浮截取器，支持 **Instagram Reels / 抖音 / YouTube / B站 / 小红书** 任意 HTML5 视频网页：

## 3 步安装到 Edge / Chrome
1. 打开 `edge://extensions`（Edge）或 `chrome://extensions`（Chrome）。
2. 打开右上角 **「开发人员模式」**。
3. 点击 **「加载解压缩的扩展」**，选择本文件夹：
   `C:\Users\Mayn\.gemini\antigravity\scratch\github-video-style-atlas\chrome-clipper`

## 使用方法
1. 在 Instagram / 抖音 / YouTube 打开想参考的视频并播放。
2. 点击浏览器右上角的 **`MotionClipper`** 图标，弹出可拖动的暗黑悬浮面板 `🎞 片段 · MotionClipper`。
3. 点 **「载入画面」** 生成胶片缩略图条，拖动滑块或点 **「设为入点 / 设为出点 / 全片」** 精准框选想要的几秒动效（支持毫秒级时间显示与 **「循环试看」**）。
4. 点击黄色主按钮 **「下载片段 ↓ + 复制 AI 反解指令」**（或 **「下载全片 ↓」**），即可直接导出视频文件并自动把带时间戳与 `AGENTS.md` 双版白模规范的反解指令复制到剪贴板；如果遇到跨域加密流，插件会自动回退并一键复制本机 `yt-dlp + ffmpeg` 1080p 原画无损剪辑命令。
