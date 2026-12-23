import { createHash, randomBytes } from "node:crypto";
import { sql } from "./db";
import type { BrowserSnapshot, TrackedTab } from "./types";
import { isSafeHttpUrl } from "./tabs";

const ROOM_ID = /^[A-Za-z0-9_-]{22,32}$/;
const BROWSER_KEY = /^[A-Za-z0-9_-]{8,64}$/;
const MAX_TABS = 1500;
const MAX_TITLE = 300;
const MAX_URL = 2000;
const STALE_MS = 14 * 24 * 60 * 60 * 1000;

export function isRoomId(value: string): boolean {
  return ROOM_ID.test(value);
}

export function isBrowserKey(value: string): boolean {
  return BROWSER_KEY.test(value);
}

function randomToken(): string {
  return randomBytes(18).toString("base64url");
}

function hashKey(key: string): string {
  return createHash("sha256").update(key).digest("hex");
}

// The code only reads a finder. Writing needs the connect key, which is never part of a shared link.
export async function createRoom(): Promise<{ code: string; connectKey: string }> {
  await expireOldRooms();
  const code = randomToken();
  const connectKey = randomToken();
  await sql("insert into tab_rooms (id, connect_key_hash) values ($1, $2)", [code, hashKey(connectKey)]);
  return { code, connectKey };
}

export async function roomForConnectKey(connectKey: string): Promise<string | null> {
  if (!ROOM_ID.test(connectKey)) return null;
  const rows = await sql<{ id: string }>("select id from tab_rooms where connect_key_hash = $1", [
    hashKey(connectKey),
  ]);
  return rows[0]?.id ?? null;
}

async function roomExists(id: string): Promise<boolean> {
  const rows = await sql<{ id: string }>("select id from tab_rooms where id = $1", [id]);
  return rows.length > 0;
}

export async function readRoom(id: string): Promise<BrowserSnapshot[] | null> {
  if (!(await roomExists(id))) return null;
  const rows = await sql<{
    browser_key: string;
    browser_name: string;
    updated_at: Date | string;
    tabs: TrackedTab[] | string;
  }>(
    "select browser_key, browser_name, updated_at, tabs from tab_snapshots where room_id = $1 order by browser_name, browser_key",
    [id],
  );
  return rows.map((row) => ({
    browserKey: row.browser_key,
    browserName: row.browser_name,
    updatedAt: new Date(row.updated_at).toISOString(),
    tabs: typeof row.tabs === "string" ? (JSON.parse(row.tabs) as TrackedTab[]) : row.tabs,
  }));
}

export function parseSnapshot(body: unknown): { browserName: string; tabs: TrackedTab[] } | { error: string } {
  if (!body || typeof body !== "object") return { error: "Expected a JSON object." };
  const record = body as { browserName?: unknown; tabs?: unknown };
  if (typeof record.browserName !== "string" || record.browserName.trim() === "") {
    return { error: "browserName is required." };
  }
  const browserName = record.browserName.trim().slice(0, 40);
  if (!Array.isArray(record.tabs)) return { error: "tabs must be a list." };
  if (record.tabs.length > MAX_TABS) return { error: "Too many tabs in one update." };

  const tabs: TrackedTab[] = [];
  for (const item of record.tabs) {
    if (!item || typeof item !== "object") return { error: "Each tab must be an object." };
    const tab = item as Record<string, unknown>;
    if (typeof tab.id !== "number" || typeof tab.windowId !== "number") {
      return { error: "Each tab needs numeric id and windowId." };
    }
    if (typeof tab.title !== "string" || typeof tab.url !== "string") {
      return { error: "Each tab needs a title and url." };
    }
    const url = tab.url.slice(0, MAX_URL);
    tabs.push({
      id: tab.id,
      windowId: tab.windowId,
      title: tab.title.slice(0, MAX_TITLE) || "Untitled",
      url,
      pinned: Boolean(tab.pinned),
      audible: Boolean(tab.audible),
      active: Boolean(tab.active),
      lastAccessed: typeof tab.lastAccessed === "number" ? tab.lastAccessed : null,
    });
    if (url && !isSafeHttpUrl(url) && !url.startsWith("chrome:") && !url.startsWith("edge:") && !url.startsWith("about:") && !url.startsWith("moz-extension:") && !url.startsWith("chrome-extension:")) {
      // Keep the title so the tab is still findable, but drop unfamiliar schemes from storage.
      tabs[tabs.length - 1].url = "";
    }
  }
  return { browserName, tabs };
}

export async function saveSnapshot(
  roomId: string,
  browserKey: string,
  browserName: string,
  tabs: TrackedTab[],
): Promise<void> {
  await sql(
    `insert into tab_snapshots (room_id, browser_key, browser_name, updated_at, tabs)
     values ($1, $2, $3, now(), $4::jsonb)
     on conflict (room_id, browser_key)
     do update set browser_name = excluded.browser_name, updated_at = now(), tabs = excluded.tabs`,
    [roomId, browserKey, browserName, JSON.stringify(tabs)],
  );
  await sql("update tab_rooms set updated_at = now() where id = $1", [roomId]);
}

async function expireOldRooms(): Promise<void> {
  const cutoff = new Date(Date.now() - STALE_MS).toISOString();
  await sql("delete from tab_rooms where updated_at < $1", [cutoff]);
}
