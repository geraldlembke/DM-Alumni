"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { ShieldAlert } from "lucide-react"
import { Meldung } from "@/components/formular-teile"
import { PfeilPunkt } from "@/components/pfeil-punkt"
import { Button } from "@/components/ui/button"
import { chatHinweisBestaetigen, einzelchatOeffnen } from "./chats.actions"
import { sicherAufrufen } from "@/lib/server-aktion"

export const KURZHINWEIS = "Nicht Ende-zu-Ende verschlüsselt – teil hier keine sensiblen Daten."

// AC-35, AC-36, EC-19, EC-20: before the first chat, once per account. Until it is confirmed the chat
// pages show only this.
export function ChatHinweis() {
  const router = useRouter()
  const mit = useSearchParams().get("mit")
  const [fehler, setFehler] = React.useState<string | null>(null)
  const [laeuft, starten] = React.useTransition()

  function bestaetigen() {
    setFehler(null)
    starten(async () => {
      const antwort = await sicherAufrufen(chatHinweisBestaetigen)
      if (antwort.status === "fehler") return setFehler(antwort.meldung ?? null)
      // EC-20: came from "Nachricht schreiben" – open that chat right away.
      if (mit) {
        const geoeffnet = await sicherAufrufen(() => einzelchatOeffnen(mit))
        if (geoeffnet?.status === "fehler") setFehler(geoeffnet.meldung ?? null)
      }
      else router.refresh()
    })
  }

  return (
    <section aria-labelledby="chat-hinweis-titel" className="grid max-w-2xl gap-5 rounded-lg border border-border bg-background p-6 md:p-8">
      <ShieldAlert aria-hidden="true" className="size-8 text-primary" />
      <h1 id="chat-hinweis-titel" className="text-2xl font-semibold">
        Bevor du chattest
      </h1>
      <ul className="grid list-disc gap-2 pl-5">
        <li>Deine Nachrichten sind auf dem Weg und auf dem Server geschützt, aber nicht Ende-zu-Ende verschlüsselt.</li>
        <li>Teil deshalb keine sensiblen Daten – keine Bankverbindungen, Passwörter, Ausweis- oder Gesundheitsdaten.</li>
        <li>
          Mehr dazu steht in der{" "}
          <Link href="/datenschutz" className="font-medium underline underline-offset-4 hover:text-primary">
            Datenschutzerklärung
          </Link>
          .
        </li>
      </ul>
      {fehler && <Meldung art="fehler">{fehler}</Meldung>}
      <Button type="button" onClick={bestaetigen} disabled={laeuft} className="justify-self-start">
        {laeuft ? "Wird gespeichert …" : "Verstanden, weiter"}
        <PfeilPunkt />
      </Button>
    </section>
  )
}
