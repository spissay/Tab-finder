const query = document.getElementById("query");
const list = document.getElementById("list");
const status = document.getElementById("status");

let tabs = [];

function hostOf(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

function render() {
  const q = query.value.trim().toLowerCase();
  const visible = tabs.filter((tab) => {
    if (!q) return true;
    return `${tab.title} ${tab.url}`.toLowerCase().includes(q);
  });
  status.textContent = `${visible.length} tab${visible.length === 1 ? "" : "s"} in this browser`;
  list.replaceChildren();
  for (const tab of visible) {
    const button = document.createElement("button");
    button.className = "tab";
    button.type = "button";
    const title = document.createElement("strong");
    title.textContent = tab.title || "Untitled";
    const meta = document.createElement("small");
    meta.textContent = hostOf(tab.url) || tab.url || "No address";
    button.append(title, meta);
    button.addEventListener("click", async () => {
      await chrome.tabs.update(tab.id, { active: true });
      await chrome.windows.update(tab.windowId, { focused: true });
      window.close();
    });
    list.append(button);
  }
}

chrome.runtime.sendMessage({ type: "list-tabs" }, (response) => {
  tabs = response?.tabs ?? [];
  render();
});

query.addEventListener("input", render);
