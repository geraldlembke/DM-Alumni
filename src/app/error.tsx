"use client"

import Link from "next/link"
import { FehlerZustand, Seitenkopf } from "@/components/seitenmuster"
import { SiteFooter } from "@/components/site-footer"

// PROJ-3 BUG-1, PROJ-2 BUG-9: the error boundary for every page. Instead of Next's English default it
// says in plain words what happened and offers two ways on: try again, or back to the start page.
// The header reads the session on the server and cannot render here; the footer can.
export default function Fehler({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <>
      <main id="inhalt" className="mx-auto w-full max-w-[1240px] px-4 pb-24">
        <Seitenkopf titel="Etwas ist schiefgelaufen" untertitel="Die Seite konnte gerade nicht geladen werden. Das liegt nicht an dir." />
        <div className="grid max-w-[60ch] gap-6">
          <FehlerZustand
            meldung="Prüf kurz deine Internetverbindung und versuch es dann noch einmal. Klappt es weiterhin nicht, geh zurück zur Startseite."
            onErneut={reset}
          />
          <Link href="/" className="justify-self-start text-sm font-medium underline underline-offset-4 hover:text-primary">
            Zur Startseite
          </Link>
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
