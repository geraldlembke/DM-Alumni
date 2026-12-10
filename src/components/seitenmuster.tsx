"use client"

import * as React from "react"
import Link from "next/link"
import { PfeilPunkt } from "@/components/pfeil-punkt"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

// The shared page pattern from docs/app-shell.md (AC-9): every feature uses these four pieces
// instead of inventing its own loading, empty and error states.

export function Seitenkopf({
  titel,
  untertitel,
  aktion,
  untertitelBreit,
}: {
  titel: string
  untertitel?: string
  aktion?: React.ReactNode
  /** The subtitle may run the full width instead of wrapping after ~46 characters. */
  untertitelBreit?: boolean
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-6 pb-8 pt-12 md:pt-16">
      <div>
        <h1 className="display text-[clamp(56px,10vw,140px)]">{titel}</h1>
        {untertitel && (
          <p className={untertitelBreit ? "mt-5 text-muted-foreground md:whitespace-nowrap" : "mt-5 max-w-[46ch] text-muted-foreground"}>{untertitel}</p>
        )}
      </div>
      {aktion}
    </div>
  )
}

export function LadeZustand({ zeilen = 3, beschriftung = "Wird geladen …" }: { zeilen?: number; beschriftung?: string }) {
  return (
    <div role="status" aria-busy="true" aria-label={beschriftung} className="grid gap-2.5">
      {Array.from({ length: zeilen }, (_, i) => (
        <Skeleton key={i} className="h-20 rounded-lg" />
      ))}
    </div>
  )
}

export function LeerZustand({ text, aktion }: { text: string; aktion?: { label: string; href: string } }) {
  return (
    <div className="grid justify-items-start gap-4 rounded-lg bg-muted p-6">
      <p>{text}</p>
      {aktion && (
        <Button asChild>
          <Link href={aktion.href}>
            {aktion.label}
            <PfeilPunkt />
          </Link>
        </Button>
      )}
    </div>
  )
}

export function FehlerZustand({
  meldung = "Das hat gerade nicht geklappt. Bitte versuch es noch einmal.",
  onErneut,
}: {
  meldung?: string
  onErneut: () => void
}) {
  return (
    <div role="alert" className="grid justify-items-start gap-4 rounded-lg bg-accent p-6 text-accent-foreground">
      <p>{meldung}</p>
      <Button variant="contrast" onClick={onErneut}>
        Erneut versuchen
        <PfeilPunkt />
      </Button>
    </div>
  )
}
