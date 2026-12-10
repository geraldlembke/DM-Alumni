import { angemeldeterNutzer } from "@/lib/supabase/nutzer"
import { kopfzeilenProfil } from "@/lib/supabase/profilfoto"
import { KopfzeileAusgeloggt, KopfzeileEingeloggt } from "./kopfzeile"

// Reads the login state on the server before the page is sent, so the header never jumps
// between logged out and logged in while loading (EC-1).
export async function SiteHeader() {
  const nutzer = await angemeldeterNutzer()
  if (!nutzer) return <KopfzeileAusgeloggt />
  const { initialen, fotoAdresse } = await kopfzeilenProfil(nutzer.id, nutzer.email)
  return <KopfzeileEingeloggt email={nutzer.email} initialen={initialen} fotoAdresse={fotoAdresse} />
}
