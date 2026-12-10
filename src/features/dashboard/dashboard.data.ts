// Server-only data for the dashboard overview.
import 'server-only'
import { cache } from 'react'
import { angemeldeterNutzer } from '@/lib/supabase/nutzer'
import { chatKennzahlen } from '@/features/chats/chats.data'
import { eigenesProfil } from '@/features/profil/profil.data'
import { istVollstaendig } from '@/features/profil/profil.rules'
import { anzahlBeitraege } from '@/features/wissen/wissen.data'
import type { Bereich } from './dashboard.rules'

export type ProfilUebersicht = { vorname: string | null; vollstaendig: boolean }

/** AC-1, AC-6: first name and completeness from the own profile (PROJ-4), read under RLS. */
export async function profilUebersicht(): Promise<ProfilUebersicht> {
  const nutzer = await angemeldeterNutzer()
  const profil = nutzer ? await eigenesProfil(nutzer.id) : null
  return { vorname: profil?.vorname ?? null, vollstaendig: profil ? istVollstaendig(profil) : false }
}

// Members and chats come from one query per request (active = a message in the last 30 days).
const chatZahlen = cache(() => chatKennzahlen())

/** AC-17, AC-18: the number of one entry tile; null when it cannot be read – the tile stays without it. */
export async function kachelZahl(bereich: Bereich): Promise<number | null> {
  try {
    if (bereich === 'beitraege') return await anzahlBeitraege()
    const zahlen = await chatZahlen()
    return bereich === 'mitglieder' ? zahlen.mitglieder : zahlen.aktiveChats
  } catch {
    return null
  }
}
