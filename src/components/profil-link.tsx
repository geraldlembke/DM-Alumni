"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { ProfilAvatar } from "./profil-avatar"

// "Mein Profil" as the circle top right (AC-2): one click leads straight to the profile page –
// no menu in between. Shows the member's photo, otherwise their initials (PROJ-4 AC-11).
// Marked as the current page on the profile and its sub-pages (AC-17).
export function ProfilLink({
  email,
  initialen,
  fotoAdresse,
  beiKlick,
}: {
  email: string
  initialen: string
  fotoAdresse: string | null
  beiKlick?: () => void
}) {
  const pfad = usePathname()
  const aktiv = pfad === "/profil" || pfad.startsWith("/profil/")
  return (
    <Link
      href="/profil"
      onClick={beiKlick}
      aria-current={aktiv ? "page" : undefined}
      title={email}
      className="group flex items-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
    >
      <span className="sr-only">Mein Profil</span>
      <ProfilAvatar
        fotoAdresse={fotoAdresse}
        initialen={initialen}
        name=""
        className={cn(
          "ring-offset-2 transition-shadow group-hover:ring-2 group-hover:ring-foreground",
          aktiv && "ring-2 ring-foreground"
        )}
      />
    </Link>
  )
}
