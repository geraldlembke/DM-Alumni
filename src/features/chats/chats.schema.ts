import { z } from "zod"

// Validation for everything members send in chats (PROJ-7). Client and Server Actions use the same schemas.

export const MAX_NACHRICHT = 2000

export const MELDUNGEN_CHAT = {
  leer: "Schreib erst etwas, bevor du sendest.",
  zuLang: `Deine Nachricht ist zu lang – bitte höchstens ${MAX_NACHRICHT} Zeichen.`,
  gruppenname: "Der Gruppenname braucht 3 bis 60 Zeichen.",
  beschreibung: "Bitte höchstens 300 Zeichen.",
  kategorie: "Bitte wähl eine Kategorie.",
  sichtbarkeit: "Bitte wähl, ob die Gruppe offen oder privat ist.",
  grund: "Bitte beschreib kurz, was passiert ist (10 bis 500 Zeichen).",
  nameVergeben: "Diesen Namen gibt es schon.",
} as const

export const KATEGORIEN = ["studium", "karriere", "regionen", "interessen"] as const
export type Kategorie = (typeof KATEGORIEN)[number]

export const nachrichtEingabe = z.object({
  chatId: z.uuid(),
  // AC-9: empty or too long messages are never sent.
  text: z.string().trim().min(1, { error: MELDUNGEN_CHAT.leer }).max(MAX_NACHRICHT, { error: MELDUNGEN_CHAT.zuLang }),
  // EC-2: the browser's id for this message.
  clientId: z.uuid(),
})

export const gruppeEingabe = z.object({
  name: z.string().trim().min(3, { error: MELDUNGEN_CHAT.gruppenname }).max(60, { error: MELDUNGEN_CHAT.gruppenname }),
  beschreibung: z.string().trim().max(300, { error: MELDUNGEN_CHAT.beschreibung }),
  kategorie: z.enum(KATEGORIEN, { error: MELDUNGEN_CHAT.kategorie }),
  sichtbarkeit: z.enum(["offen", "privat"], { error: MELDUNGEN_CHAT.sichtbarkeit }),
})
export type GruppeFormularWerte = z.input<typeof gruppeEingabe>

export const gruppeBearbeitenEingabe = gruppeEingabe.omit({ sichtbarkeit: true })

export const meldungEingabe = z.object({
  chatId: z.uuid(),
  gemeldetId: z.uuid(),
  grund: z.string().trim().min(10, { error: MELDUNGEN_CHAT.grund }).max(500, { error: MELDUNGEN_CHAT.grund }),
})

/** Search and filters of the group overview live in the address (AC-18). */
export const gruppenFilter = z.object({
  q: z.string().trim().max(60).catch(""),
  reiter: z.enum(["alle", "meine"]).catch("alle"),
  kategorie: z.enum(["alle", ...KATEGORIEN]).catch("alle"),
})
export type GruppenFilter = z.output<typeof gruppenFilter>
