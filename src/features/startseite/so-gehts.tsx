import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { soGehts } from "./startseite.content"

// The steps are placeholders until the sign-up path is agreed (open question in the spec).
export function SoGehts() {
  return (
    <section aria-labelledby="so-gehts-titel" className="mx-auto max-w-[1240px] px-4 pb-20 md:pb-24">
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-foreground pb-6">
        <h2 id="so-gehts-titel" className="display text-[clamp(64px,9vw,128px)]">{soGehts.titel}</h2>
        <Link
          href="/registrieren"
          className="group flex items-center gap-4 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4"
        >
          <span className="meta sr-only text-sm sm:not-sr-only">Jetzt registrieren</span>
          <span
            aria-hidden="true"
            className="grid size-20 place-items-center rounded-full bg-primary text-primary-foreground transition-transform group-hover:translate-x-2 group-hover:bg-primary-hover md:size-28"
          >
            <ArrowRight className="size-10 md:size-14" strokeWidth={1.5} />
          </span>
        </Link>
      </div>
      <ol className="mt-8 grid gap-6 md:grid-cols-3 md:gap-0">
        {soGehts.schritte.map((s, i) => (
          <li key={s.titel} className="flex items-start gap-3 md:border-l md:border-border md:px-6 md:first:border-l-0 md:first:pl-0">
            <span aria-hidden="true" className="font-display text-6xl font-light leading-[0.85]">{i + 1}.</span>
            <div>
              <h3 className="font-display text-xl font-normal lowercase leading-tight">{s.titel}</h3>
              <p className="mt-2 max-w-[40ch] text-sm text-muted-foreground">{s.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
