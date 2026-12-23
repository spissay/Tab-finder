import Link from "next/link";

export function SiteHeader({ current }: { current?: "find" | "setup" | "privacy" }) {
  return (
    <header className="site-header">
      <Link href="/" className="brand">
        <span className="brand-mark" aria-hidden="true">
          ⌕
        </span>
        <span>
          <strong>Tab Finder</strong>
          <small>Free, no account</small>
        </span>
      </Link>
      <nav aria-label="Primary">
        <Link href="/" aria-current={current === "find" ? "page" : undefined}>
          Find a tab
        </Link>
        <Link href="/setup" aria-current={current === "setup" ? "page" : undefined}>
          Connect browsers
        </Link>
        <Link href="/privacy" aria-current={current === "privacy" ? "page" : undefined}>
          Privacy
        </Link>
      </nav>
    </header>
  );
}
