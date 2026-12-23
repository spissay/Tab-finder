# Tab Finder

Tab Finder is a free way to search open browser tabs and get back to the one you lost. It is meant to be shared as a link. There is no account and no paid plan.

A website cannot read the tabs in Chrome or Edge by itself. Browsers block that. Tab Finder pairs a public search page with a small extension:

1. Open the site and try the sample search.
2. Choose **Track my real tabs** to create a finder with a private connect key and a view-only link.
3. Load the extension in Chrome and in Edge, then paste the finder address and connect key into the extension settings.
4. Search titles and addresses across the browsers you connected.

Chrome and Edge already search tabs inside one browser with `Ctrl+Shift+A` (`Cmd+Shift+A` on a Mac). Tab Finder is for tabs spread across browsers and windows.

## Run locally

```bash
npm install
env -u DATABASE_URL npm run dev
```

Open http://127.0.0.1:3000.

The local database is PGlite in `.pglite/`. Do not commit that folder.

## What gets stored

Only after someone connects a browser: tab title, address, window, pinned state, whether the tab is playing sound, and when it was last used. Page contents, passwords, and cookies are not read. Unused finders expire after 14 days.

The view-only link shows those titles and addresses but cannot change them. The connect key lets a browser add tabs and is stored only as a hash on the server.

## Hosting

The extension cannot sign in to a website, so the site must be reachable without sign-in. On Cursor hosting, choose **Public**.
