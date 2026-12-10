import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import { PfeilPunkt } from "@/components/pfeil-punkt"
import { Seitenkopf } from "@/components/seitenmuster"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { Button } from "@/components/ui/button"
import { KontoEinstellungen } from "@/features/konto/konto-einstellungen"
import { ProfilAnsicht } from "@/features/profil/profil-ansicht"
import { eigenesProfil, fotoAdresse } from "@/features/profil/profil.data"
import { angemeldeterNutzer } from "@/lib/supabase/nutzer"

// "Mein Profil": the own profile (PROJ-4) with the account functions below it (PROJ-2).
export const metadata: Metadata = { title: "Mein Profil – Alumni-Netzwerk DHBW Mannheim" }

export default async function Page() {
  // The proxy already guards this page; checking again here keeps it safe on its own.
  const nutzer = await angemeldeterNutzer()
  if (!nutzer) redirect("/anmelden?weiter=%2Fprofil")
  const profil = await eigenesProfil(nutzer.id)
  const foto = await fotoAdresse(profil?.fotoPfad ?? null)

  return (
    <>
      <SiteHeader />
      <main id="inhalt" className="mx-auto grid max-w-[1240px] gap-8 px-4 pb-24">
        <Seitenkopf
          titel="Mein Profil"
          untertitel={`Angemeldet als ${nutzer.email}`}
          aktion={
            profil?.vorname ? (
              <Button asChild>
                <Link href="/profil/bearbeiten">
                  Profil bearbeiten
                  <PfeilPunkt />
                </Link>
              </Button>
            ) : undefined
          }
        />
        <ProfilAnsicht profil={profil} fotoAdresse={foto} />
        <section aria-labelledby="konto-titel" className="grid gap-4">
          <h2 id="konto-titel" className="text-xs font-semibold uppercase tracking-wide">
            Konto
          </h2>
          <KontoEinstellungen />
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
