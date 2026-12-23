import { SiteHeader } from "../components/SiteHeader";

export const metadata = {
  title: "Privacy · Tab Finder",
};

export default function PrivacyPage() {
  return (
    <main>
      <SiteHeader current="privacy" />
      <article className="prose">
        <p className="eyebrow">No account, no ads</p>
        <h1>What Tab Finder can see.</h1>
        <p>
          The sample search stays in your browser. Nothing from the sample is saved on a server.
        </p>
        <p>
          When you connect a browser, the extension sends that browser’s open tab titles, addresses, window, and
          last-used time to the finder you created. It does not read the text on the page, passwords, or cookies.
        </p>
        <p>
          A finder is stored only so the browsers you connected, and anyone you give the link to, can search the
          same list. Finders that go unused for 14 days are deleted. There is no sign-in and no paid plan.
        </p>
        <p>
          The view-only link shows your tabs but cannot change them. The connect key lets a browser add tabs, so keep
          it to yourself. Tab titles and addresses can reveal work, health, or personal pages. Do not post either one
          in a public channel.
        </p>
        <p>
          Favicons are not fetched from the sites you have open. Each tab is marked with a letter from its address,
          so opening the finder does not notify those sites.
        </p>
      </article>
    </main>
  );
}
