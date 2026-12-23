const serverUrl = document.getElementById("serverUrl");
const roomCode = document.getElementById("roomCode");
const status = document.getElementById("status");

chrome.storage.local.get(["serverUrl", "roomCode", "lastSync"], (stored) => {
  serverUrl.value = stored.serverUrl || "";
  roomCode.value = stored.roomCode || "";
  status.textContent = stored.lastSync || "";
});

document.getElementById("save").addEventListener("click", async () => {
  const address = serverUrl.value.trim().replace(/\/$/, "");
  const code = roomCode.value.trim();
  if (!address || !code) {
    status.textContent = "Enter both the finder address and the code.";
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
  await chrome.storage.local.set({ serverUrl: origin, roomCode: code });
  await chrome.runtime.sendMessage({ type: "sync-now" });
  const stored = await chrome.storage.local.get(["lastSync"]);
  status.textContent = stored.lastSync || "Saved.";
});
