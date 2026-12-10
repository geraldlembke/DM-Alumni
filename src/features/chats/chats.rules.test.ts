import {
  anzahlUngelesen,
  anzeigeName,
  datumTrenner,
  gruppenFiltern,
  knopfFuerGruppe,
  mitgliederText,
  sortiereNachrichten,
  vorschauText,
  type GruppeKurz,
} from "./chats.rules"
import { gruppenFilter } from "./chats.schema"

describe("Chat-Liste", () => {
  it("zeigt gelöschte Konten als „Ehemaliges Mitglied“ (AC-12)", () => {
    expect(anzeigeName("Lea Weber")).toBe("Lea Weber")
    expect(anzeigeName(null)).toBe("Ehemaliges Mitglied")
  })

  it("kürzt die letzte Nachricht auf eine Zeile und markiert eigene (AC-1)", () => {
    expect(vorschauText("Hallo\n  du", false)).toBe("Hallo du")
    expect(vorschauText("x".repeat(80), true)).toMatch(/^Du: x{59}…$/)
    expect(vorschauText(null, false)).toBe("Noch keine Nachrichten")
  })

  it("zählt ungelesene Chats ohne stumme (AC-10, AC-11)", () => {
    expect(
      anzahlUngelesen([
        { ungelesen: true, stumm: false },
        { ungelesen: true, stumm: true },
        { ungelesen: false, stumm: false },
      ])
    ).toBe(1)
  })
})

describe("Verlauf", () => {
  it("ordnet gleichzeitige Nachrichten bei allen gleich (EC-3)", () => {
    const zeit = "2026-11-16T10:00:00Z"
    expect(sortiereNachrichten([{ id: 9, erstellt_am: zeit }, { id: 3, erstellt_am: zeit }, { id: 1, erstellt_am: "2026-11-16T11:00:00Z" }]).map((n) => n.id)).toEqual([3, 9, 1])
  })

  it("trennt nach Tagen", () => {
    const jetzt = new Date("2026-11-16T12:00:00Z")
    expect(datumTrenner(new Date("2026-11-16T08:00:00Z"), jetzt)).toBe("Heute")
    expect(datumTrenner(new Date("2026-11-15T08:00:00Z"), jetzt)).toBe("Gestern")
    expect(datumTrenner(new Date("2026-11-02T08:00:00Z"), jetzt)).toBe("2. November 2026")
  })
})

describe("Gruppen", () => {
  const gruppen: GruppeKurz[] = [
    { id: "1", name: "MMK Jahrgang 2023", beschreibung: null, kategorie: "studium", sichtbarkeit: "offen", mitglieder: 52, meinStatus: "dabei", bildAdresse: null },
    { id: "2", name: "Freelance Talk", beschreibung: "Selbstständig in den Medien", kategorie: "karriere", sichtbarkeit: "privat", mitglieder: 34, meinStatus: "keiner", bildAdresse: null },
    { id: "3", name: "Rhein-Neckar", beschreibung: null, kategorie: "regionen", sichtbarkeit: "offen", mitglieder: 1, meinStatus: "verwalter", bildAdresse: null },
  ]
  const filter = (werte: Record<string, string>) => gruppenFilter.parse(werte)

  it("kombiniert Suche, Reiter und Kategorie (AC-18)", () => {
    expect(gruppenFiltern(gruppen, filter({})).map((g) => g.id)).toEqual(["1", "2", "3"])
    expect(gruppenFiltern(gruppen, filter({ reiter: "meine" })).map((g) => g.id)).toEqual(["1", "3"])
    expect(gruppenFiltern(gruppen, filter({ kategorie: "karriere" })).map((g) => g.id)).toEqual(["2"])
    expect(gruppenFiltern(gruppen, filter({ q: "selbstständig" })).map((g) => g.id)).toEqual(["2"])
    expect(gruppenFiltern(gruppen, filter({ q: "mmk", reiter: "meine", kategorie: "regionen" }))).toEqual([])
  })

  it("ignoriert unbekannte Filterwerte aus der Adresse", () => {
    expect(filter({ reiter: "irgendwas", kategorie: "xyz" })).toEqual({ q: "", reiter: "alle", kategorie: "alle" })
  })

  it("zeigt den passenden Knopf (AC-17, AC-19, AC-20)", () => {
    expect(knopfFuerGruppe({ sichtbarkeit: "offen", meinStatus: "keiner" })).toBe("beitreten")
    expect(knopfFuerGruppe({ sichtbarkeit: "privat", meinStatus: "keiner" })).toBe("anfragen")
    expect(knopfFuerGruppe({ sichtbarkeit: "privat", meinStatus: "angefragt" })).toBe("angefragt")
    expect(knopfFuerGruppe({ sichtbarkeit: "privat", meinStatus: "verwalter" })).toBe("oeffnen")
  })

  it("schreibt die Mitgliederzahl richtig", () => {
    expect(mitgliederText(1)).toBe("1 Mitglied")
    expect(mitgliederText(34)).toBe("34 Mitglieder")
  })
})
