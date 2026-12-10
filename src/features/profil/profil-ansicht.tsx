"use client"

import { LeerZustand } from "@/components/seitenmuster"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ProfilKarte, type PrivatesFeld } from "./profil-karte"
import { istVollstaendig, sichtbareFelder, type Profil } from "./profil.rules"

// The own profile on "Mein Profil", with a switch to the preview as others see it (AC-9).
export function ProfilAnsicht({ profil, fotoAdresse }: { profil: Profil | null; fotoAdresse: string | null }) {
  if (!profil || !istVollstaendig(profil)) {
    return (
      <LeerZustand
        text="Du hast noch kein Profil. Leg es an, damit andere dich finden – es dauert nur eine Minute."
        aktion={{ label: "Profil anlegen", href: "/profil/bearbeiten" }}
      />
    )
  }

  const nurFuerDich: PrivatesFeld[] = [
    !profil.stadtSichtbar && "stadt",
    !profil.berufSichtbar && "beruf",
    !profil.linkedinSichtbar && "linkedin",
    !profil.instagramSichtbar && "instagram",
  ].filter((f): f is PrivatesFeld => Boolean(f))

  return (
    <Tabs defaultValue="meins" className="grid gap-4">
      <TabsList className="justify-self-start">
        <TabsTrigger value="meins">Mein Profil</TabsTrigger>
        <TabsTrigger value="vorschau">Vorschau: so sehen dich andere</TabsTrigger>
      </TabsList>
      <TabsContent value="meins">
        <ProfilKarte profil={profil} fotoAdresse={fotoAdresse} nurFuerDich={nurFuerDich} eigenes />
      </TabsContent>
      <TabsContent value="vorschau">
        <ProfilKarte profil={sichtbareFelder(profil)} fotoAdresse={fotoAdresse} />
      </TabsContent>
    </Tabs>
  )
}
