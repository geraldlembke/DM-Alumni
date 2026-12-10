import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import { PfeilPunkt } from "@/components/pfeil-punkt"
import { Button } from "@/components/ui/button"
import { ChatFenster } from "@/features/chats/chat-fenster"
import { chatMitNachrichten, gruppeExistiert, gruppenVerwaltung } from "@/features/chats/chats.data"
import { GruppenVerwaltung } from "@/features/chats/gruppen-verwaltung"
import { angemeldeterNutzer } from "@/lib/supabase/nutzer"

export const metadata: Metadata = { title: "Gruppenchat – Alumni-Netzwerk DHBW Mannheim" }

// AC-19, AC-20, AC-22, AC-25, AC-26: the group chat; admins get "Gruppe verwalten". Non-members see no
// messages (AC-8); a deleted group says so (EC-12).
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const nutzer = await angemeldeterNutzer()
  if (!nutzer) redirect(`/anmelden?weiter=${encodeURIComponent(`/dashboard/gruppenchats/${id}`)}`)
  const chat = await chatMitNachrichten(id)

  if (!chat && !(await gruppeExistiert(id))) {
    return (
      <div className="grid justify-items-start gap-4 rounded-lg bg-muted p-6 pt-6">
        <h1 className="text-lg font-semibold">Diese Gruppe gibt es nicht mehr</h1>
        <p>Eine Verwalterin oder ein Verwalter hat sie gelöscht. In der Übersicht findest du andere Gruppen.</p>
        <Button asChild>
          <Link href="/dashboard/gruppenchats">
            Zur Gruppenübersicht
            <PfeilPunkt />
          </Link>
        </Button>
      </div>
    )
  }
  if (!chat) {
    return (
      <div className="grid justify-items-start gap-4 rounded-lg bg-muted p-6 pt-6">
        <h1 className="text-lg font-semibold">Du bist (noch) nicht in dieser Gruppe</h1>
        <p>Tritt ihr in der Übersicht bei oder frag an – bei privaten Gruppen nimmt dich eine Verwalterin oder ein Verwalter auf.</p>
        <Button asChild>
          <Link href="/dashboard/gruppenchats">
            Zur Gruppenübersicht
            <PfeilPunkt />
          </Link>
        </Button>
      </div>
    )
  }
  if (chat.art === "einzel") redirect(`/dashboard/chats/${id}`)

  const verwaltung = chat.ichBinVerwalter ? (
    <GruppenVerwaltung
      chatId={chat.id}
      gruppe={{ name: chat.name, beschreibung: chat.beschreibung, kategorie: chat.kategorie ?? "interessen", bildAdresse: chat.bildAdresse }}
      verwaltung={await gruppenVerwaltung(chat.id)}
      ichId={nutzer.id}
    />
  ) : undefined

  return (
    <div className="pt-2">
      <ChatFenster
        key={chat.id}
        chat={chat}
        ichId={nutzer.id}
        zurueck={{ href: "/dashboard/gruppenchats", label: "Zurück zur Gruppenübersicht", immer: true }}
        verwaltung={verwaltung}
      />
    </div>
  )
}
