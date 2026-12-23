import type { FinderTab } from "./types";
import { withWindowLabels } from "./tabs";

const hour = 60 * 60 * 1000;

type SampleTab = Omit<FinderTab, "lastAccessed" | "windowLabel" | "sample"> & { hoursAgo: number };

const raw: SampleTab[] = [
  { id: 1, windowId: 10, title: "Q4 planning doc", url: "https://docs.google.com/document/d/q4-planning", pinned: true, audible: false, active: true, hoursAgo: 0.1, browserKey: "chrome", browserName: "Chrome" },
  { id: 2, windowId: 10, title: "Inbox (14) - Mail", url: "https://mail.google.com/mail/u/0/#inbox", pinned: true, audible: false, active: false, hoursAgo: 0.4, browserKey: "chrome", browserName: "Chrome" },
  { id: 3, windowId: 10, title: "Pull request #482: Retry checkout webhook", url: "https://github.com/example/shop/pull/482", pinned: false, audible: false, active: false, hoursAgo: 1.2, browserKey: "chrome", browserName: "Chrome" },
  { id: 4, windowId: 10, title: "How browsers restore sessions", url: "https://developer.chrome.com/docs/extensions/reference/api/sessions", pinned: false, audible: false, active: false, hoursAgo: 5, browserKey: "chrome", browserName: "Chrome" },
  { id: 5, windowId: 11, title: "Standing desk comparison", url: "https://www.wirecutter.com/reviews/standing-desks/", pinned: false, audible: false, active: false, hoursAgo: 26, browserKey: "chrome", browserName: "Chrome" },
  { id: 6, windowId: 11, title: "Standing desk comparison", url: "https://www.wirecutter.com/reviews/standing-desks/", pinned: false, audible: false, active: false, hoursAgo: 3, browserKey: "chrome", browserName: "Chrome" },
  { id: 7, windowId: 11, title: "Lo-fi beats to focus", url: "https://www.youtube.com/watch?v=focus-radio", pinned: false, audible: true, active: true, hoursAgo: 0.2, browserKey: "chrome", browserName: "Chrome" },
  { id: 8, windowId: 11, title: "Weeknight pasta, 20 minutes", url: "https://cooking.example/pasta-weeknight", pinned: false, audible: false, active: false, hoursAgo: 50, browserKey: "chrome", browserName: "Chrome" },
  { id: 9, windowId: 20, title: "Vendor invoice portal", url: "https://billing.example/invoices/8841", pinned: false, audible: false, active: true, hoursAgo: 0.6, browserKey: "edge", browserName: "Edge" },
  { id: 10, windowId: 20, title: "Team calendar", url: "https://outlook.office.com/calendar/view/week", pinned: true, audible: false, active: false, hoursAgo: 2.5, browserKey: "edge", browserName: "Edge" },
  { id: 11, windowId: 20, title: "Flight options to Lisbon", url: "https://www.google.com/travel/flights?q=lisbon", pinned: false, audible: false, active: false, hoursAgo: 8, browserKey: "edge", browserName: "Edge" },
  { id: 12, windowId: 21, title: "Benefits enrollment closes Friday", url: "https://hr.example/benefits/2026", pinned: false, audible: false, active: false, hoursAgo: 30, browserKey: "edge", browserName: "Edge" },
  { id: 13, windowId: 21, title: "CSS anchor positioning", url: "https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_anchor_positioning", pinned: false, audible: false, active: true, hoursAgo: 4, browserKey: "edge", browserName: "Edge" },
  { id: 14, windowId: 30, title: "Apartment listings, north side", url: "https://homes.example/search?area=north", pinned: false, audible: false, active: true, hoursAgo: 12, browserKey: "firefox", browserName: "Firefox" },
  { id: 15, windowId: 30, title: "Train timetable", url: "https://transit.example/lines/red", pinned: false, audible: false, active: false, hoursAgo: 18, browserKey: "firefox", browserName: "Firefox" },
  { id: 16, windowId: 30, title: "Pull request #482: Retry checkout webhook", url: "https://github.com/example/shop/pull/482", pinned: false, audible: false, active: false, hoursAgo: 7, browserKey: "firefox", browserName: "Firefox" },
];

export function sampleTabs(now: number | null): FinderTab[] {
  return withWindowLabels(
    raw.map(({ hoursAgo, ...tab }) => ({
      ...tab,
      sample: true,
      lastAccessed: now == null ? null : now - hoursAgo * hour,
    })),
  );
}

export function sampleForgottenCount(): number {
  return raw.filter((tab) => !tab.pinned && tab.hoursAgo >= 2).length;
}
