import Link from "next/link";
import { SiteHeader } from "../components/SiteHeader";

export const metadata = {
  title: "Connect browsers · Tab Finder",
};

export default function SetupPage() {
  return (
    <main>
      <SiteHeader current="setup" />
      <article className="prose">
        <p className="eyebrow">Free, and meant to be shared</p>
        <h1>Connect the browsers on this computer.</h1>
        <p>
          A normal website is not allowed to see the tabs in Chrome, Edge, or Firefox. That is a browser security
          rule. Tab Finder uses a small free extension in each browser, and a private connect key, to put those
          tabs in one search.
        </p>

        <h2>Already built in</h2>
        <p>
          If the tab is in the browser you are using, try this first. In Chrome or Edge, press{" "}
          <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>A</kbd> (<kbd>Cmd</kbd>+<kbd>Shift</kbd>+<kbd>A</kbd> on a Mac).
          In Firefox, focus the address bar, type <kbd>%</kbd>, then Space, then a word from the tab.
        </p>

        <h2>1. Download the extension</h2>
        <p>
          <a className="primary" href="/tab-finder-extension.zip">
            Download Tab Finder for Chrome and Edge
          </a>
        </p>
        <p>Unzip it. Keep the folder somewhere you will not delete, because the browser loads it from there.</p>

        <h2>2. Add it to Chrome</h2>
        <ol>
          <li>Open <code>chrome://extensions</code>.</li>
          <li>Turn on Developer mode.</li>
          <li>Choose Load unpacked and select the unzipped folder.</li>
        </ol>

        <h2>3. Add the same folder to Edge</h2>
        <ol>
          <li>Open <code>edge://extensions</code>.</li>
          <li>Turn on Developer mode.</li>
          <li>Choose Load unpacked and select the same unzipped folder.</li>
        </ol>

        <h2>4. Link them to one finder</h2>
        <ol>
          <li>
            On the <Link href="/">Find a tab</Link> page, choose Track my real tabs. Copy the connect key.
          </li>
          <li>Click the Tab Finder button in Chrome, open Settings, and paste this site’s address and the connect key.</li>
          <li>Allow the extension to send tab titles and addresses to this site.</li>
          <li>Do the same in Edge. Both browsers then appear in the same search.</li>
        </ol>

        <h2>What you get after that</h2>
        <ul>
          <li>One search across the browsers you connected.</li>
          <li>The browser and window for each tab.</li>
          <li>Duplicates, pinned tabs, tabs playing sound, and tabs left quiet for a couple of hours.</li>
          <li>A view-only link you can open on your phone to see what is still open on the computer.</li>
          <li>The extension button can jump straight to the original tab in that browser.</li>
        </ul>

        <h2>Limits worth knowing</h2>
        <ul>
          <li>This preview is installed by loading the folder. A store listing would make that one click; it needs a Chrome Web Store and Edge Add-ons developer account.</li>
          <li>Anyone with your view-only link can see the tab titles and addresses, but cannot change them.</li>
          <li>Keep the connect key to yourself. Anyone who has it can add tabs to your finder.</li>
          <li>Opening a result from the website opens the page. Jumping to the already-open tab happens from the extension in that browser.</li>
          <li>Firefox is not in this first download. The same idea works there with a Firefox add-on.</li>
        </ul>
      </article>
    </main>
  );
}
