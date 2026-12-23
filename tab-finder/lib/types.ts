export type TrackedTab = {
  id: number;
  windowId: number;
  title: string;
  url: string;
  pinned: boolean;
  audible: boolean;
  active: boolean;
  lastAccessed: number | null;
};

export type BrowserSnapshot = {
  browserKey: string;
  browserName: string;
  updatedAt: string;
  tabs: TrackedTab[];
};

export type FinderTab = TrackedTab & {
  browserKey: string;
  browserName: string;
  windowLabel: string;
  sample?: boolean;
};
