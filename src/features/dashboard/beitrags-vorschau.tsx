import Link from "next/link"
import { Kachel } from "@/components/kachel"
import { LeerZustand } from "@/components/seitenmuster"
import type { Beitrag } from "@/features/wissen/wissen.data"
import { datum, THEMA_NAMEN } from "@/features/wissen/wissen.rules"

// AC-16: the three newest posts, each one click from the post.
export function BeitragsVorschau({ beitraege }: { beitraege: Beitrag[] }) {
  return (
    <Kachel ton="weiss" className="grid gap-3 p-5 md:p-6">
      <section aria-labelledby="beitrags-vorschau-titel" className="grid gap-3">
        <div className="flex items-center justify-between gap-4">
          <h2 id="beitrags-vorschau-titel" className="text-lg font-semibold">
            Neueste Beiträge
          </h2>
          {beitraege.length > 0 && (
            <Link href="/dashboard/beitraege" className="shrink-0 text-sm font-medium underline underline-offset-4 hover:text-primary">
              Alle Beiträge
            </Link>
          )}
        </div>
        {beitraege.length === 0 ? (
          <LeerZustand text="Noch keine Beiträge. Teil als Erste:r dein Wissen." aktion={{ label: "Beitrag schreiben", href: "/dashboard/beitraege/neu" }} />
        ) : (
          <ul className="grid gap-1">
            {beitraege.map((b) => (
              <li key={b.id}>
                <Link
                  href={`/dashboard/beitraege/${b.id}`}
                  className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-lg p-2.5 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {/* AC-15: the cover image, or a quiet placeholder in the topic colour. */}
                  {b.titelbild ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={b.titelbild} alt="" loading="lazy" className="size-14 rounded-md object-cover" />
                  ) : (
                    <span aria-hidden="true" className="size-14 rounded-md bg-accent" />
                  )}
                  <span className="grid min-w-0 gap-0.5">
                    <span className="text-xs font-medium text-primary">{THEMA_NAMEN[b.thema]}</span>
                    <span className="truncate text-sm font-semibold">{b.titel}</span>
                    <span className="text-xs text-muted-foreground">
                      {b.autor ? `${b.autor.vorname} ${b.autor.nachname}` : "Ehemaliges Mitglied"} · <time dateTime={b.erstelltAm}>{datum(b.erstelltAm)}</time>
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </Kachel>
  )
}
