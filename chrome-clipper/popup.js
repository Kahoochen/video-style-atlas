(async () => {
  const msgEl = document.getElementById("msg");
  const retryBtn = document.getElementById("retryBtn");

  async function launch() {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab || !tab.id || !tab.url || !/^https?:\/\//i.test(tab.url)) {
      msgEl.textContent = "当前是浏览器新建标签页或系统页，无法注入视频截取器。请先打开 Instagram / 抖音 / YouTube / B站 等视频网页，再点击右上角 M 图标！";
      return;
    }
    try {
      await chrome.tabs.sendMessage(tab.id, { type: "MOTION_CLIPPER_TOGGLE" });
      window.close();
    } catch (e) {
      try {
        await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          files: ["content.js"],
        });
        await new Promise((r) => setTimeout(r, 120));
        await chrome.tabs.sendMessage(tab.id, { type: "MOTION_CLIPPER_TOGGLE" });
        window.close();
      } catch (err) {
        msgEl.textContent = "未能自动唤起面板，请刷新当前视频网页后再点一次 M 图标。";
        retryBtn.style.display = "block";
      }
    }
  }

  retryBtn.onclick = launch;
  launch();
})();
