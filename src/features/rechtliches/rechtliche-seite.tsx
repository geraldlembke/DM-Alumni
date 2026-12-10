import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { BEISPIELTEXT } from "./rechtliches.content"

/** Marks a placeholder in the running text so nobody overlooks it. */
export function Platzhalter({ children }: { children: React.ReactNode }) {
  return <mark className="rounded bg-accent px-1 text-accent-foreground">{children}</mark>
}

export function Abschnitt({ titel, children }: { titel: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-3">
      <h2 className="text-xl font-semibold">{titel}</h2>
      <div className="grid gap-3 leading-relaxed [&_a]:underline [&_a]:underline-offset-4 [&_ul]:list-disc [&_ul]:pl-5">{children}</div>
    </section>
  )
}

// PROJ-1 AC-21: the public frame for Impressum, Datenschutz and Kontakt, with the example notice on top.
export function RechtlicheSeite({ titel, intro, children }: { titel: string; intro?: string; children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main id="inhalt" className="mx-auto max-w-[1240px] px-4 pb-24 pt-12 md:pt-16">
        <h1 className="display text-[clamp(56px,10vw,140px)]">{titel}</h1>
        {intro && <p className="mt-5 max-w-[60ch] text-muted-foreground">{intro}</p>}
        {BEISPIELTEXT && (
          <p role="note" className="mt-8 max-w-[75ch] rounded-lg border border-primary bg-accent p-4 text-sm font-medium text-accent-foreground">
            Beispieltext – vor dem Livegang durch echte Angaben ersetzen und rechtlich prüfen lassen. Markierte Stellen sind Platzhalter.
          </p>
        )}
        <div className="mt-10 grid max-w-[75ch] gap-10">{children}</div>
      </main>
      <SiteFooter />
    </>
  )
}
