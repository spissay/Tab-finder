import type { FinderTab, TrackedTab } from "./types";

const SAFE_PROTOCOLS = new Set(["http:", "https:"]);

export function isSafeHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return SAFE_PROTOCOLS.has(url.protocol);
  } catch {
    return false;
  }
}

export function hostOf(value: string): string {
  try {
    return new URL(value).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

export function normalizeUrl(value: string): string {
  try {
    const url = new URL(value);
    url.hash = "";
    if (url.pathname.length > 1 && url.pathname.endsWith("/")) {
      url.pathname = url.pathname.slice(0, -1);
    }
    return url.toString();
  } catch {
    return value.trim();
  }
}

export function monogram(tab: Pick<TrackedTab, "title" | "url">): string {
  const host = hostOf(tab.url);
  const source = host || tab.title || "?";
  return source.slice(0, 1).toUpperCase();
}

export function idleLabel(lastAccessed: number | null, now = Date.now()): string {
  if (!lastAccessed) return "Time unknown";
  const minutes = Math.max(0, Math.round((now - lastAccessed) / 60000));
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;
  const days = Math.round(hours / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
}

export function isForgotten(tab: Pick<TrackedTab, "lastAccessed" | "pinned">, now = Date.now()): boolean {
  if (tab.pinned || !tab.lastAccessed) return false;
  return now - tab.lastAccessed >= 2 * 60 * 60 * 1000;
}

export function duplicateKeys(tabs: FinderTab[]): Set<string> {
  const counts = new Map<string, number>();
  for (const tab of tabs) {
    const key = normalizeUrl(tab.url);
    if (!key) continue;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return new Set([...counts.entries()].filter(([, count]) => count > 1).map(([key]) => key));
}

function score(tab: FinderTab, query: string): number {
  const q = query.trim().toLowerCase();
  if (!q) return 1;
  const title = tab.title.toLowerCase();
  const url = tab.url.toLowerCase();
  const host = hostOf(tab.url).toLowerCase();
  const browser = tab.browserName.toLowerCase();
  const haystack = `${title} ${host} ${url} ${browser} ${tab.windowLabel.toLowerCase()}`;
  const words = q.split(/\s+/).filter(Boolean);
  if (!words.every((word) => haystack.includes(word))) return 0;
  if (title === q || host === q) return 100;
  if (title.startsWith(q)) return 80;
  if (title.includes(q)) return 60;
  if (host.includes(q)) return 50;
  if (url.includes(q)) return 40;
  if (browser.includes(q)) return 20;
  return 15;
}

export function searchTabs(tabs: FinderTab[], query: string): FinderTab[] {
  return tabs
    .map((tab) => ({ tab, rank: score(tab, query) }))
    .filter((item) => item.rank > 0)
    .sort((a, b) => b.rank - a.rank || (b.tab.lastAccessed ?? 0) - (a.tab.lastAccessed ?? 0))
    .map((item) => item.tab);
}

export function withWindowLabels(
  tabs: Array<TrackedTab & { browserKey: string; browserName: string; sample?: boolean }>,
): FinderTab[] {
  const windows = new Map<string, number[]>();
  for (const tab of tabs) {
    const key = tab.browserKey;
    const list = windows.get(key) ?? [];
    if (!list.includes(tab.windowId)) list.push(tab.windowId);
    windows.set(key, list);
  }
  for (const list of windows.values()) list.sort((a, b) => a - b);

  return tabs.map((tab) => {
    const list = windows.get(tab.browserKey) ?? [tab.windowId];
    const index = Math.max(0, list.indexOf(tab.windowId));
    return {
      ...tab,
      windowLabel: list.length > 1 ? `Window ${index + 1}` : "Window",
    };
  });
}
