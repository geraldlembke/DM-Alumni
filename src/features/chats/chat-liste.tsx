"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Search, UsersRound } from "lucide-react"
import { feldKlassen, Meldung } from "@/components/formular-teile"
import { ProfilAvatar } from "@/components/profil-avatar"
import { LeerZustand } from "@/components/seitenmuster"
import { Input } from "@/components/ui/input"
import { relativeZeit } from "@/features/dashboard/dashboard.rules"
import { cn } from "@/lib/utils"
import { einzelchatOeffnen, mitgliederFinden } from "./chats.actions"
import type { ChatEintrag, Person } from "./chats.data"
import { vorschauText } from "./chats.rules"
import { useEchtzeit } from "./use-echtzeit"
import { sicherAufrufen } from "@/lib/server-aktion"

function initialenVon(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((t) => t.charAt(0))
    .join("")
    .toUpperCase()
}

function chatAdresse(c: Pick<ChatEintrag, "id" | "art">) {
  return c.art === "gruppe" ? `/dashboard/gruppenchats/${c.id}` : `/dashboard/chats/${c.id}`
}

// AC-1, AC-13, AC-15: the member's conversations with search; the search also finds members to start a chat.
export function ChatListe({ chats, aktivId }: { chats: ChatEintrag[]; aktivId?: string }) {
  const router = useRouter()
  const [suche, setSuche] = React.useState("")
  const [treffer, setTreffer] = React.useState<Person[]>([])
  const [fehler, setFehler] = React.useState<string | null>(null)
  const [oeffnet, starten] = React.useTransition()
  const jetzt = new Date()

  // AC-4: a new message in any own chat refreshes the list (order, preview, unread dot).
  useEchtzeit({ beiNachricht: () => router.refresh() })

  React.useEffect(() => {
    const begriff = suche.trim()
    if (begriff.length < 2) return
    let aktuell = true
    const verzoegert = setTimeout(async () => {
      const gefunden = await mitgliederFinden(begriff)
      if (aktuell) setTreffer(gefunden)
    }, 250)
    return () => {
      aktuell = false
      clearTimeout(verzoegert)
    }
  }, [suche])

  const begriff = suche.trim().toLocaleLowerCase("de-DE")
  const sichtbar = begriff ? chats.filter((c) => c.name.toLocaleLowerCase("de-DE").includes(begriff)) : chats
  const bekannte = new Set(chats.map((c) => c.partnerId))
  const neueKontakte = begriff.length >= 2 ? treffer.filter((p) => !bekannte.has(p.id)) : []

  function oeffnen(person: Person) {
    setFehler(null)
    starten(async () => {
      const antwort = await sicherAufrufen(() => einzelchatOeffnen(person.id))
      if (antwort?.status === "fehler") setFehler(antwort.meldung ?? null)
    })
  }

  return (
    <section aria-labelledby="chats-titel" className="grid content-start gap-4 rounded-lg border border-border bg-background p-4">
      {/* AC-39: no "new chat" button – the search below starts new chats. */}
      <h1 id="chats-titel" className="display text-[clamp(40px,6vw,56px)]">
        Chats
      </h1>

      <div className="relative">
        <Search aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <label htmlFor="chat-suche" className="sr-only">
          Personen oder Chats suchen
        </label>
        <Input
          id="chat-suche"
          type="search"
          value={suche}
          onChange={(e) => setSuche(e.target.value)}
          placeholder="Name eingeben, um einen Chat zu starten …"
          className={cn(feldKlassen, "pl-10")}
        />
      </div>

      {fehler && <Meldung art="fehler">{fehler}</Meldung>}

      {chats.length === 0 && !begriff ? (
        <LeerZustand
          text="Noch keine Chats. Such oben nach einem Namen oder finde Leute im Mitgliederverzeichnis."
          aktion={{ label: "Mitglieder finden", href: "/dashboard/mitglieder" }}
        />
      ) : (
        <ul aria-label="Deine Unterhaltungen" className="grid gap-1">
          {sichtbar.map((c) => (
            <li key={c.id}>
              <Link
                href={chatAdresse(c)}
                aria-current={c.id === aktivId ? "page" : undefined}
                className={cn(
                  "grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-lg p-2.5 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  c.id === aktivId && "bg-accent hover:bg-accent"
                )}
              >
                {c.art === "gruppe" && c.fotoAdresse ? (
                  // eslint-disable-next-line @next/next/no-img-element -- signed address of the group image (AC-27)
                  <img src={c.fotoAdresse} alt="" className="size-10 rounded-full object-cover" />
                ) : c.art === "gruppe" ? (
                  <span aria-hidden="true" className="grid size-10 place-items-center rounded-full bg-accent">
                    <UsersRound className="size-4 text-primary" />
                  </span>
                ) : (
                  <ProfilAvatar fotoAdresse={c.fotoAdresse} initialen={initialenVon(c.name)} name="" />
                )}
                <span className="min-w-0">
                  <span className={cn("block truncate text-sm", c.ungelesen ? "font-bold" : "font-semibold")}>{c.name}</span>
                  <span className="block truncate text-xs text-muted-foreground">{vorschauText(c.letzteNachricht, c.vonMir)}</span>
                </span>
                <span className="grid justify-items-end gap-1 text-xs text-muted-foreground">
                  {c.letzteNachrichtAm && <time dateTime={c.letzteNachrichtAm}>{relativeZeit(new Date(c.letzteNachrichtAm), jetzt)}</time>}
                  {c.ungelesen && !c.stumm && (
                    <span className="size-2.5 rounded-full bg-primary">
                      <span className="sr-only">ungelesen</span>
                    </span>
                  )}
                </span>
              </Link>
            </li>
          ))}
          {begriff && sichtbar.length === 0 && neueKontakte.length === 0 && (
            <li className="p-2.5 text-sm text-muted-foreground">Niemand gefunden. Prüf die Schreibweise.</li>
          )}
        </ul>
      )}

      {neueKontakte.length > 0 && (
        <div className="grid gap-1">
          <h2 className="px-2.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Mitglieder</h2>
          <ul aria-label="Mitglieder, mit denen du schreiben kannst" className="grid gap-1">
            {neueKontakte.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  disabled={oeffnet}
                  onClick={() => oeffnen(p)}
                  className="grid w-full grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-lg p-2.5 text-left hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
                >
                  <ProfilAvatar fotoAdresse={p.fotoAdresse} initialen={initialenVon(p.name)} name="" />
                  <span className="truncate text-sm font-semibold">
                    {p.name}
                    <span className="block text-xs font-normal text-muted-foreground">Chat beginnen</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
