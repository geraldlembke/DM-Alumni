// PROJ-1 AC-21: every placeholder of Impressum, Datenschutz and Kontakt in one place. Before going live
// the real details go in here – and the texts are checked by a lawyer (docs/privacy.md → Offene Punkte).

/** Shown on all three pages until the real details are in. Set to false once they are. */
export const BEISPIELTEXT = false

export const ANBIETER = {
  name: "Prof. Dr. Gerald Lembke",
  rolle: "Studiengangsleitung Digitale Medien (MMK) an der DHBW Mannheim – betreibt digital.connect privat",
  strasse: "c/o DHBW Mannheim, Digitale Medien – Medienmanagement und Kommunikation (MMK), Coblitzallee 1–9",
  ort: "68163 Mannheim",
  email: "Gerald.Lembke@dhbw.de",
} as const

export const HOSTING = "Hostinger International Ltd., Serverstandort Frankfurt am Main, Deutschland"

export const AUFSICHTSBEHOERDE = {
  name: "Der Landesbeauftragte für den Datenschutz und die Informationsfreiheit Baden-Württemberg",
  web: "https://www.baden-wuerttemberg.datenschutz.de",
} as const

export const STAND = "12. Dezember 2026"
