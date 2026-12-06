import { connection } from "next/server";
import { ScamShield } from "@/components/ScamShield";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";

export default async function Home() {
  // Render per request, so every page gets its own Content-Security-Policy nonce.
  await connection();
  return (
    <>
      <SiteHeader />
      <main id="main" tabIndex={-1}>
        <ScamShield />
      </main>
      <SiteFooter />
    </>
  );
}
