"use client"

import Link from "next/link"
import "./globals.css"

// PROJ-3 BUG-1: the last fallback when even the root layout fails. It replaces the layout, so it brings
// its own html and body and stays minimal: no fonts, no header, just a message and two ways on.
export default function GlobalerFehler({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="de">
      <body className="bg-background font-sans text-foreground antialiased">
        <main id="inhalt" className="mx-auto grid max-w-[60ch] gap-5 px-4 py-16">
          <h1 className="text-3xl font-semibold">Etwas ist schiefgelaufen</h1>
          <p>Die Seite konnte gerade nicht geladen werden. Prüf kurz deine Internetverbindung und versuch es dann noch einmal.</p>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={reset}
              className="h-11 rounded-full bg-primary px-5 text-sm font-medium uppercase tracking-wide text-primary-foreground hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              Erneut versuchen
            </button>
            <Link href="/" className="text-sm font-medium underline underline-offset-4 hover:text-primary">
              Zur Startseite
            </Link>
          </div>
        </main>
      </body>
    </html>
  )
}
