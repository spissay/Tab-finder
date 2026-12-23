import type { Metadata } from "next";
import { Finder } from "../../components/Finder";
import { SiteHeader } from "../../components/SiteHeader";
import { isRoomId } from "@/lib/rooms";

export const metadata: Metadata = {
  title: "Shared tabs · Tab Finder",
  robots: { index: false, follow: false },
};

export default async function RoomPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  return (
    <main>
      <SiteHeader current="find" />
      {isRoomId(code) ? (
        <Finder lockedCode={code} />
      ) : (
        <section className="prose">
          <h1>That finder link is not valid.</h1>
          <p>Ask for a new link from the person who connected the browsers.</p>
        </section>
      )}
    </main>
  );
}
