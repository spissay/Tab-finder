"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import type { BrowserSnapshot, FinderTab } from "@/lib/types";
import {
  duplicateKeys,
  hostOf,
  idleLabel,
  isForgotten,
  isSafeHttpUrl,
  monogram,
  normalizeUrl,
  searchTabs,
  withWindowLabels,
} from "@/lib/tabs";
import { sampleForgottenCount, sampleTabs } from "@/lib/sample";

type Filter = "all" | "duplicates" | "forgotten" | "pinned" | "audible";
type Mode = "sample" | "live";

const STORAGE_KEY = "tab-finder-owner";

type Owner = { code: string; connectKey: string };

function savedOwner(): Owner | null {
  try {
    const value = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null") as Partial<Owner> | null;
    return value?.code && value.connectKey ? { code: value.code, connectKey: value.connectKey } : null;
  } catch {
    return null;
  }
}

function flatten(browsers: BrowserSnapshot[]): FinderTab[] {
  return withWindowLabels(
    browsers.flatMap((browser) =>
      browser.tabs.map((tab) => ({
        ...tab,
        browserKey: browser.browserKey,
        browserName: browser.browserName,
      })),
    ),
  );
}

export function Finder({ lockedCode }: { lockedCode?: string }) {
  const [mode, setMode] = useState<Mode>(lockedCode ? "live" : "sample");
  const [room, setRoom] = useState(lockedCode ?? "");
  const [connectKey, setConnectKey] = useState("");
  const [browsers, setBrowsers] = useState<BrowserSnapshot[]>([]);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [browserFilter, setBrowserFilter] = useState("all");
  const [active, setActive] = useState(0);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [origin, setOrigin] = useState("");
  const [now, setNow] = useState<number | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const tabs = useMemo(() => (mode === "sample" ? sampleTabs(now) : flatten(browsers)), [mode, browsers, now]);
  const duplicates = useMemo(() => duplicateKeys(tabs), [tabs]);

  const visible = useMemo(() => {
    const filtered = tabs.filter((tab) => {
      if (browserFilter !== "all" && tab.browserName !== browserFilter) return false;
      if (filter === "duplicates") return duplicates.has(normalizeUrl(tab.url));
      if (filter === "forgotten") return now != null && isForgotten(tab, now);
      if (filter === "pinned") return tab.pinned;
      if (filter === "audible") return tab.audible;
      return true;
    });
    return searchTabs(filtered, query);
  }, [tabs, browserFilter, filter, duplicates, query, now]);

  const browserNames = useMemo(
    () => [...new Set(tabs.map((tab) => tab.browserName))].sort(),
    [tabs],
  );

  useEffect(() => {
    setActive(0);
  }, [query, filter, browserFilter, mode]);

  useEffect(() => {
    setNow(Date.now());
    setOrigin(window.location.origin);
    if (lockedCode) return;
    const owner = savedOwner();
    if (owner) {
      setRoom(owner.code);
      setConnectKey(owner.connectKey);
    }
  }, [lockedCode]);

  useEffect(() => {
    if (mode !== "live" || !room) return;
    let cancelled = false;

    async function refresh() {
      try {
        const response = await fetch(`/api/rooms/${room}`, { cache: "no-store" });
        const data = (await response.json()) as { browsers?: BrowserSnapshot[]; error?: string };
        if (cancelled) return;
        if (response.status === 404 && !lockedCode) {
          window.localStorage.removeItem(STORAGE_KEY);
          setRoom("");
          setConnectKey("");
          setMode("sample");
          setStatus("Your finder expired. Choose Track my real tabs to start a new one.");
          return;
        }
        if (!response.ok) {
          setStatus(data.error ?? "Could not load tabs.");
          return;
        }
        setBrowsers(data.browsers ?? []);
        const count = (data.browsers ?? []).reduce((sum, browser) => sum + browser.tabs.length, 0);
        setStatus(
          count === 0
            ? "Waiting for a browser to check in. Connect the free extension, then come back here."
            : `${count} open tab${count === 1 ? "" : "s"} across ${data.browsers?.length ?? 0} browser${(data.browsers?.length ?? 0) === 1 ? "" : "s"}.`,
        );
      } catch {
        if (!cancelled) setStatus("Could not refresh the tab list.");
      }
    }

    refresh();
    const timer = window.setInterval(refresh, 4000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [mode, room, lockedCode]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      const typing = target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA");
      if ((event.key === "/" || ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k")) && !typing) {
        event.preventDefault();
        searchRef.current?.focus();
      }
      if (event.key === "ArrowDown") {
        event.preventDefault();
        setActive((index) => Math.min(visible.length - 1, index + 1));
      }
      if (event.key === "ArrowUp") {
        event.preventDefault();
        setActive((index) => Math.max(0, index - 1));
      }
      if (event.key === "Enter" && visible[active] && document.activeElement === searchRef.current) {
        event.preventDefault();
        openTab(visible[active]);
      }
      if (event.key === "Escape") {
        setQuery("");
        searchRef.current?.blur();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [visible, active]);

  async function startLive() {
    setBusy(true);
    setStatus("");
    try {
      if (!room) {
        const response = await fetch("/api/rooms", { method: "POST" });
        const data = (await response.json()) as Partial<Owner> & { error?: string };
        if (!response.ok || !data.code || !data.connectKey) {
          setStatus(data.error ?? "Could not start a finder.");
          return;
        }
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ code: data.code, connectKey: data.connectKey }));
        setRoom(data.code);
        setConnectKey(data.connectKey);
      }
      setMode("live");
      setBrowsers([]);
      setQuery("");
      setFilter("all");
      setBrowserFilter("all");
      setStatus("");
    } finally {
      setBusy(false);
    }
  }

  function openTab(tab: FinderTab) {
    if (tab.sample) {
      setStatus("This is a sample tab. Connect your browsers to search the real ones.");
      return;
    }
    if (!isSafeHttpUrl(tab.url)) {
      setStatus("That tab does not have a web address this page can open.");
      return;
    }
    window.open(tab.url, "_blank", "noopener,noreferrer");
    setStatus(`Opened ${tab.title}. If the original tab is still open, switch to ${tab.browserName} to return to it.`);
  }

  async function copyLink() {
    if (!room) return;
    const url = `${window.location.origin}/r/${room}`;
    await navigator.clipboard.writeText(url);
    setStatus("View-only link copied. People with it can see these tab titles and addresses, but cannot change them.");
  }

  async function copyConnectKey() {
    await navigator.clipboard.writeText(connectKey);
    setStatus("Connect key copied. Paste it only into your own browsers.");
  }

  const forgottenCount =
    mode === "sample"
      ? sampleForgottenCount()
      : now == null
        ? 0
        : tabs.filter((tab) => isForgotten(tab, now)).length;
  const duplicateCount = tabs.filter((tab) => duplicates.has(normalizeUrl(tab.url))).length;
  const audibleCount = tabs.filter((tab) => tab.audible).length;
  const selected = visible[active];

  return (
    <div className="finder">
      <section className="hero">
        <p className="eyebrow">{mode === "sample" ? "Try it with sample tabs" : "Your connected browsers"}</p>
        <h1>Find the tab you meant to keep.</h1>
        <p className="lede">
          Search every open tab in one place, see which browser and window it is in, and get back to the page.
          Chrome and Edge can already search tabs inside one browser. Tab Finder is for the pile spread across both.
        </p>
        <div className="hero-actions">
          {mode === "sample" ? (
            <button type="button" className="primary" onClick={startLive} disabled={busy}>
              {room ? "Show my tabs" : "Track my real tabs"}
            </button>
          ) : (
            <button
              type="button"
              className="secondary"
              onClick={() => {
                setMode("sample");
                setQuery("");
                setFilter("all");
                setBrowserFilter("all");
                setStatus("");
              }}
            >
              Back to the sample
            </button>
          )}
          <Link className="secondary" href="/setup">
            How to connect Chrome and Edge
          </Link>
          {mode === "live" && room ? (
            <button type="button" className="secondary" onClick={copyLink}>
              Copy view-only link
            </button>
          ) : null}
          {mode === "live" && !lockedCode && connectKey ? (
            <button type="button" className="secondary" onClick={copyConnectKey}>
              Copy connect key
            </button>
          ) : null}
        </div>
      </section>

      <section className="stats" aria-label="Tab summary">
        <article>
          <strong>{tabs.length}</strong>
          <span>Open tabs</span>
        </article>
        <article>
          <strong>{browserNames.length}</strong>
          <span>Browsers</span>
        </article>
        <article>
          <strong>{forgottenCount}</strong>
          <span>Quiet for 2+ hours</span>
        </article>
        <article>
          <strong>{duplicateCount}</strong>
          <span>Duplicate tabs</span>
        </article>
      </section>

      <section className="toolbar">
        <label className="search">
          <span>Search tabs</span>
          <input
            ref={searchRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Title, site, or browser — try pasta, invoice, or Edge"
            autoComplete="off"
          />
        </label>
        <div className="filters" role="tablist" aria-label="Tab filters">
          {(
            [
              ["all", "All"],
              ["forgotten", "Forgotten"],
              ["duplicates", "Duplicates"],
              ["pinned", "Pinned"],
              ["audible", `Playing${audibleCount ? ` (${audibleCount})` : ""}`],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              role="tab"
              aria-selected={filter === value}
              className={filter === value ? "chip on" : "chip"}
              onClick={() => setFilter(value)}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="filters" aria-label="Browser filter">
          <button
            type="button"
            className={browserFilter === "all" ? "chip on" : "chip"}
            onClick={() => setBrowserFilter("all")}
          >
            Every browser
          </button>
          {browserNames.map((name) => (
            <button
              key={name}
              type="button"
              className={browserFilter === name ? "chip on" : "chip"}
              onClick={() => setBrowserFilter(name)}
            >
              {name}
            </button>
          ))}
        </div>
      </section>

      <p className="status" role="status">
        {status || (mode === "sample" ? "Sample tabs, so you can try the search before connecting anything." : "")}
      </p>

      {mode === "live" && room ? (
        <p className="room-line">
          {lockedCode ? (
            "View-only: you can search these tabs, but not change the list."
          ) : (
            <>
              Finder address <code>{origin}</code> · private connect key <code>{connectKey}</code> · paste both into
              the extension on your own browsers, and do not share the key.
            </>
          )}
        </p>
      ) : null}

      <div className="results" role="listbox" aria-label="Matching tabs">
        {visible.length === 0 ? (
          <p className="empty">
            {tabs.length === 0 && !query
              ? "No tabs yet. Connect a browser, or go back to the sample."
              : "No tabs match that search."}
          </p>
        ) : (
          visible.map((tab, index) => {
            const duplicate = duplicates.has(normalizeUrl(tab.url));
            return (
              <button
                key={`${tab.browserKey}-${tab.id}-${tab.url}`}
                type="button"
                role="option"
                aria-selected={index === active}
                className={index === active ? "tab-row active" : "tab-row"}
                onMouseEnter={() => setActive(index)}
                onClick={() => openTab(tab)}
              >
                <span className="mono" aria-hidden="true">
                  {monogram(tab)}
                </span>
                <span className="tab-copy">
                  <strong>{tab.title}</strong>
                  <small>
                    {hostOf(tab.url) || "No web address"} · {now == null ? " " : idleLabel(tab.lastAccessed, now)}
                  </small>
                </span>
                <span className="tab-meta">
                  <em>{tab.browserName}</em>
                  <span>{tab.windowLabel}</span>
                  {tab.pinned ? <span>Pinned</span> : null}
                  {tab.audible ? <span>Playing</span> : null}
                  {duplicate ? <span>Duplicate</span> : null}
                  {now != null && isForgotten(tab, now) ? <span>Quiet</span> : null}
                </span>
              </button>
            );
          })
        )}
      </div>

      {selected ? (
        <p className="hint">
          Enter opens the selected page. Use the Tab Finder button inside {selected.browserName} when you want the
          original tab brought forward.
        </p>
      ) : null}
    </div>
  );
}
