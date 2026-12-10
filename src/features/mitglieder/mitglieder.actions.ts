"use server"

import { z } from "zod"
import { einMitglied } from "./mitglieder.data"
import type { Mitglied } from "./mitglieder.rules"

/** PROJ-7 AC-31: loads one profile when someone clicks a name or photo – nothing is fetched in advance. */
export async function mitgliedProfilLaden(id: string): Promise<Mitglied | null> {
  const gueltig = z.uuid().safeParse(id)
  if (!gueltig.success) return null
  return einMitglied(gueltig.data)
}
