import { Finder } from "./components/Finder";
import { SiteHeader } from "./components/SiteHeader";

export default function HomePage() {
  return (
    <main>
      <SiteHeader current="find" />
      <Finder />
    </main>
  );
}
