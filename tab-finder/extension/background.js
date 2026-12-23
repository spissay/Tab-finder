const ALARM = "tab-finder-sync";

chrome.runtime.onInstalled.addListener(() => {
  chrome.alarms.create(ALARM, { periodInMinutes: 1 });
  syncTabs();
});

chrome.runtime.onStartup.addListener(() => {
  syncTabs();
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === ALARM) syncTabs();
});

chrome.tabs.onCreated.addListener(scheduleSync);
chrome.tabs.onRemoved.addListener(scheduleSync);
chrome.tabs.onUpdated.addListener(scheduleSync);
chrome.tabs.onMoved.addListener(scheduleSync);
chrome.tabs.onAttached.addListener(scheduleSync);
chrome.tabs.onDetached.addListener(scheduleSync);

let timer = 0;
function scheduleSync() {
  clearTimeout(timer);
  timer = setTimeout(syncTabs, 1500);
}

function browserName() {
  const ua = navigator.userAgent;
  if (ua.includes("Edg/")) return "Edge";
  if (ua.includes("Firefox/")) return "Firefox";
  if (ua.includes("Chrome/")) return "Chrome";
  return "Browser";
}

async function settings() {
  const stored = await chrome.storage.local.get(["serverUrl", "roomCode", "browserKey"]);
  let browserKey = stored.browserKey;
  if (!browserKey) {
    browserKey = crypto.randomUUID().replace(/-/g, "").slice(0, 16);
    await chrome.storage.local.set({ browserKey });
  }
  return {
    serverUrl: typeof stored.serverUrl === "string" ? stored.serverUrl.replace(/\/$/, "") : "",
    roomCode: typeof stored.roomCode === "string" ? stored.roomCode : "",
    browserKey,
  };
}

async function collectTabs() {
  const tabs = await chrome.tabs.query({});
  return tabs.map((tab) => ({
    id: tab.id ?? 0,
    windowId: tab.windowId ?? 0,
    title: tab.title || "Untitled",
    url: tab.url || "",
    pinned: Boolean(tab.pinned),
    audible: Boolean(tab.audible),
    active: Boolean(tab.active),
    lastAccessed: typeof tab.lastAccessed === "number" ? tab.lastAccessed : null,
  }));
}

async function syncTabs() {
  const { serverUrl, roomCode, browserKey } = await settings();
  if (!serverUrl || !roomCode) return;
  const origin = `${serverUrl}/*`;
  const allowed = await chrome.permissions.contains({ origins: [origin] });
  if (!allowed) return;

  const tabs = await collectTabs();
  try {
    const response = await fetch(`${serverUrl}/api/rooms/${roomCode}/browsers/${browserKey}`, {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ browserName: browserName(), tabs }),
    });
    const detail = response.ok ? `Synced ${tabs.length} tabs` : `Sync failed (${response.status})`;
    await chrome.storage.local.set({ lastSync: detail, lastSyncAt: Date.now() });
  } catch {
    await chrome.storage.local.set({ lastSync: "Sync failed. Is the finder address reachable?", lastSyncAt: Date.now() });
  }
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === "sync-now") {
    syncTabs().then(() => sendResponse({ ok: true }));
    return true;
  }
  if (message?.type === "list-tabs") {
    collectTabs().then((tabs) => sendResponse({ tabs, browserName: browserName() }));
    return true;
  }
  return false;
});
