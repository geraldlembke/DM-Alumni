"use client"

import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { ProfilAvatar } from "./profil-avatar"

// A member's avatar that opens the photo large on click (PROJ-4 AC-17). Without a photo it is
// just the initials – there is nothing to enlarge.
export function ProfilFotoGross({
  fotoAdresse,
  initialen,
  name,
  groesse = "mittel",
}: {
  fotoAdresse: string | null
  initialen: string
  name: string
  groesse?: "klein" | "mittel"
}) {
  if (!fotoAdresse) return <ProfilAvatar fotoAdresse={null} initialen={initialen} name={name} groesse={groesse} />

  return (
    <Dialog>
      <DialogTrigger
        aria-label={`Profilfoto von ${name} vergrößern`}
        className="shrink-0 cursor-zoom-in rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        <ProfilAvatar fotoAdresse={fotoAdresse} initialen={initialen} name="" groesse={groesse} />
      </DialogTrigger>
      <DialogContent className="w-auto max-w-[min(90vw,560px)] gap-3 p-4 sm:rounded-lg">
        <DialogTitle className="pr-12 text-base font-semibold">{name}</DialogTitle>
        <DialogDescription className="sr-only">Profilfoto in groß</DialogDescription>
        {/* Signed, short-lived address from a private bucket – next/image would cache it beyond its lifetime. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={fotoAdresse}
          alt={`Profilfoto von ${name}`}
          width={512}
          height={512}
          className="aspect-square w-[min(80vw,512px)] rounded-lg object-cover"
        />
      </DialogContent>
    </Dialog>
  )
}
