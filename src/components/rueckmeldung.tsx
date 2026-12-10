"use client"

import * as React from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { toast } from "sonner"

// Feedback after a redirect (app shell → "Rückmeldung"): a redirect target carries ?hinweis=<art>,
// this shows the matching message once and removes the parameter, so a reload does not repeat it.
export const HINWEISE: Record<string, string> = {
  abgemeldet: "Du bist abgemeldet.",
  geloescht: "Dein Konto ist gelöscht.",
  willkommen: "Willkommen bei digital.connect! Deine E-Mail-Adresse ist bestätigt.",
  passwort: "Dein neues Passwort ist gespeichert.",
  "profil-gespeichert": "Profil gespeichert.",
  "profil-angelegt": "Profil angelegt – willkommen in deiner Übersicht!",
  "beitrag-veroeffentlicht": "Beitrag veröffentlicht.",
  "beitrag-gespeichert": "Änderungen gespeichert.",
  "beitrag-geloescht": "Beitrag gelöscht.",
  "gruppe-geloescht": "Gruppe gelöscht.",
  "chat-geloescht": "Chat gelöscht.",
  "bild-fehlgeschlagen": "Die Gruppe ist erstellt, nur das Bild hat nicht geklappt – du kannst es unter „Gruppe verwalten“ hinzufügen.",
}

export function Rueckmeldung() {
  const parameter = useSearchParams()
  const pfad = usePathname()
  const router = useRouter()
  const hinweis = parameter.get("hinweis")

  React.useEffect(() => {
    if (!hinweis || !HINWEISE[hinweis]) return
    // A fixed id: React may run this effect twice (dev Strict Mode) before the parameter is gone.
    toast.success(HINWEISE[hinweis], { id: `hinweis-${hinweis}` })
    const rest = new URLSearchParams(parameter.toString())
    rest.delete("hinweis")
    const suche = rest.toString()
    router.replace(suche ? `${pfad}?${suche}` : pfad, { scroll: false })
  }, [hinweis, parameter, pfad, router])

  return null
}
