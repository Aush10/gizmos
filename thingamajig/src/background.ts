// Clicking the toolbar button opens a Thingamajig window for that tab, or brings back the one already open.

chrome.action.onClicked.addListener(async (tab) => {
  if (tab.id === undefined) return;
  const page = chrome.runtime.getURL(`window.html?tab=${tab.id}`);
  const open = await chrome.runtime.getContexts({ contextTypes: ["TAB" as chrome.runtime.ContextType] });
  const existing = open.find((c) => c.documentUrl === page);
  if (existing) {
    await chrome.windows.update(existing.windowId, { focused: true });
    // The click just renewed our access to the tab, so the window can scan it again.
    await chrome.runtime.sendMessage({ type: "scan", tab: tab.id });
    return;
  }
  await chrome.windows.create({ url: page, type: "popup", width: 760, height: 460 });
});
