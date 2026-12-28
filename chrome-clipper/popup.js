(async () => {
  const statusEl = document.getElementById("status");
  const openBtn = document.getElementById("openPanelBtn");
  const copyCliBtn = document.getElementById("copyFullCliBtn");
  const copyPromptBtn = document.getElementById("copyPromptBtn");

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const url = tab && tab.url ? tab.url : "";
  const isWeb = /^https?:\/\//i.test(url);

  if (!tab || !tab.id || !isWeb) {
    statusEl.textContent = "当前是浏览器系统页/新建标签页。请先切到 Instagram / 抖音 / YouTube / B站 等视频网页，再点此按钮！";
    openBtn.disabled = true;
    openBtn.style.opacity = "0.45";
    return;
  }

  statusEl.textContent = `当前网页：${new URL(url).hostname}（点击下方黄色按钮即可在视频右下角弹出截取条）`;

  async function openOverlay() {
    try {
      statusEl.textContent = "正在注入悬浮截取面板...";
      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        files: ["content.js"],
      });
      const res = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => {
          if (typeof window.__MC_TOGGLE_PANEL__ === "function") {
            return window.__MC_TOGGLE_PANEL__();
          }
          return "no-hook";
        },
      });
      const ret = res && res[0] ? res[0].result : "ok";
      statusEl.textContent = ret === "shown"
        ? "✅ 悬浮截取面板已在页面右下角弹出！（现在可以直接去页面拖滑块选片段）"
        : ret === "hidden"
        ? "已隐藏页面悬浮截取面板，再点一次可重新显示。"
        : `状态：${ret}`;
    } catch (err) {
      statusEl.textContent = "注入失败：" + (err && err.message ? err.message : String(err));
    }
  }

  openBtn.onclick = openOverlay;

  copyCliBtn.onclick = async () => {
    const slug = `clip_${Date.now().toString().slice(-6)}`;
    const cmd = `yt-dlp -f "bv*+ba/b" --merge-output-format mp4 -o "${slug}_full.mp4" "${url}"`;
    await navigator.clipboard.writeText(cmd);
    statusEl.textContent = "✅ 已复制本机 yt-dlp 全片 1080p 下载命令！";
  };

  copyPromptBtn.onclick = async () => {
    const prompt = [
      `请反解并复刻以下参考视频，按 AGENTS.md 规范用 Remotion 双版入库（复刻原版 + 同代码去风格几何白模版，横竖屏 16:9 & 9:16 均适配）：`,
      `- 来源链接：${url}`,
      `- 反解要求：完整拆解运镜、转场、速度曲线、回弹、交错时序、文字效果与光学后期；动效骨架写入 MotionTemplate，配色/字体/材质独立写入 StyleToken；永久禁止第5点「缓慢推进」。`,
    ].join("\n");
    await navigator.clipboard.writeText(prompt);
    statusEl.textContent = "✅ 已复制 AI 反解复现指令，直接粘贴发给 AI 即可！";
  };
})();
