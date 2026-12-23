const serverUrl = document.getElementById("serverUrl");
const connectKey = document.getElementById("connectKey");
const status = document.getElementById("status");

chrome.storage.local.get(["serverUrl", "connectKey", "lastSync"], (stored) => {
  serverUrl.value = stored.serverUrl || "";
  connectKey.value = stored.connectKey || "";
  status.textContent = stored.lastSync || "";
});

document.getElementById("save").addEventListener("click", async () => {
  const address = serverUrl.value.trim().replace(/\/$/, "");
  const key = connectKey.value.trim();
  if (!address || !key) {
    status.textContent = "Enter both the finder address and the connect key.";
    return;
  }
  let origin;
  try {
    origin = new URL(address).origin;
  } catch {
    status.textContent = "That finder address is not a valid URL.";
    return;
  }
  const granted = await chrome.permissions.request({ origins: [`${origin}/*`] });
  if (!granted) {
    status.textContent = "Permission was not granted, so this browser will stay local.";
    return;
  }
  await chrome.storage.local.set({ serverUrl: origin, connectKey: key });
  await chrome.runtime.sendMessage({ type: "sync-now" });
  const stored = await chrome.storage.local.get(["lastSync"]);
  status.textContent = stored.lastSync || "Saved.";
});
