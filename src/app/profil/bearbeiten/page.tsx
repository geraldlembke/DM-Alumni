import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { Seitenkopf } from "@/components/seitenmuster"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { ProfilFormular } from "@/features/profil/profil-formular"
import { eigenesProfil, fotoAdresse } from "@/features/profil/profil.data"
import { initialen, istVollstaendig } from "@/features/profil/profil.rules"
import { angemeldeterNutzer } from "@/lib/supabase/nutzer"

export const metadata: Metadata = { title: "Profil bearbeiten – Alumni-Netzwerk DHBW Mannheim" }

// PROJ-4 AC-1 to AC-7, AC-24: create or edit the own profile; the first setup shows where it leads.
export default async function Page() {
  const nutzer = await angemeldeterNutzer()
  if (!nutzer) redirect("/anmelden?weiter=%2Fprofil%2Fbearbeiten")
  const profil = await eigenesProfil(nutzer.id)
  const neu = !profil || !istVollstaendig(profil)

  return (
    <>
      <SiteHeader />
      <main id="inhalt" className="mx-auto grid max-w-[880px] gap-8 px-4 pb-24">
        <Seitenkopf
          titel={neu ? "Profil anlegen" : "Profil bearbeiten"}
          untertitel={neu ? "Ein paar Angaben, damit andere aus deinem Studiengang dich finden." : undefined}
        />
        {neu && (
          <p className="-mt-4 text-sm font-semibold">
            Schritt 1 von 2: Profil anlegen – danach geht&apos;s zur Übersicht
          </p>
        )}
        <ProfilFormular
          profil={profil}
          fotoAdresse={await fotoAdresse(profil?.fotoPfad ?? null)}
          initialen={initialen(profil?.vorname ?? null, profil?.nachname ?? null, nutzer.email)}
          neu={neu}
        />
      </main>
      <SiteFooter />
    </>
  )
}
