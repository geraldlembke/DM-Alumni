import { z } from "zod"

// Filters of the member directory, read from the address (AC-2, AC-3). Unknown values fall back to "alle".
export const verzeichnisFilter = z.object({
  q: z.string().trim().max(60).catch(""),
  studiengang: z.enum(["alle", "MMK", "MPG"]).catch("alle"),
  stadt: z.string().trim().max(60).catch(""),
  // AC-13: a metropolitan area chosen on the map (its centre city).
  region: z.string().trim().max(60).catch(""),
  jahrgang: z
    .string()
    .regex(/^\d{4}$/)
    .catch(""),
})
export type VerzeichnisFilter = z.output<typeof verzeichnisFilter>
