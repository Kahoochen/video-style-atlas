chrome.action.onClicked.addListener(async (tab) => {
  if (!tab.id) return;
  try {
    await chrome.tabs.sendMessage(tab.id, { type: "MOTION_CLIPPER_TOGGLE" });
  } catch (e) {
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ["content.js"],
    });
    setTimeout(() => {
      chrome.tabs.sendMessage(tab.id, { type: "MOTION_CLIPPER_TOGGLE" }).catch(() => {});
    }, 150);
  }
});
