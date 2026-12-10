// Server-only: every complete member profile as other members may see it (AC-1, AC-8). Read only
// through the view profile_fuer_mitglieder – hidden fields are already empty there.
import 'server-only'
import { angemeldeterNutzer } from '@/lib/supabase/nutzer'
import { fotosSignieren } from '@/lib/supabase/profilfoto'
import { createClient } from '@/lib/supabase/server'
import type { Mitglied } from './mitglieder.rules'

type Zeile = Omit<Mitglied, 'fotoAdresse' | 'interessen'> & { interessen: string[] | null; foto_pfad: string | null }

const SPALTEN = 'id, vorname, nachname, studiengang, anfangsjahr, stadt, beruf, kurzvorstellung, interessen, linkedin, instagram, foto_pfad'

async function alsMitglieder(zeilen: Zeile[]): Promise<Mitglied[]> {
  const fotos = await fotosSignieren(zeilen.map((z) => z.foto_pfad))
  return zeilen.map(({ foto_pfad, interessen, ...rest }) => ({
    ...rest,
    interessen: interessen ?? [],
    fotoAdresse: foto_pfad ? (fotos.get(foto_pfad) ?? null) : null,
  }))
}

export async function alleMitglieder(): Promise<{ mitglieder: Mitglied[]; ichId: string | null }> {
  const nutzer = await angemeldeterNutzer()
  if (!nutzer) return { mitglieder: [], ichId: null }
  const supabase = await createClient()
  const { data, error } = await supabase.from('profile_fuer_mitglieder').select(SPALTEN).order('nachname').order('vorname')
  if (error) throw new Error(`Mitglieder nicht lesbar: ${error.message}`)
  return { ichId: nutzer.id, mitglieder: await alsMitglieder((data ?? []) as Zeile[]) }
}

/** One member for the profile dialog (PROJ-7 AC-31); null without login or without a complete profile. */
export async function einMitglied(id: string): Promise<Mitglied | null> {
  if (!(await angemeldeterNutzer())) return null
  const supabase = await createClient()
  const { data, error } = await supabase.from('profile_fuer_mitglieder').select(SPALTEN).eq('id', id).maybeSingle()
  if (error) throw new Error(`Mitglied nicht lesbar: ${error.message}`)
  return data ? ((await alsMitglieder([data as Zeile]))[0] ?? null) : null
}
