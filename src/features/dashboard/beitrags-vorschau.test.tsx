import { render, screen, within } from "@testing-library/react"
import type { Beitrag } from "@/features/wissen/wissen.data"
import { BeitragsVorschau } from "./beitrags-vorschau"

const beitrag = (id: string, werte: Partial<Beitrag> = {}): Beitrag => ({
  id,
  titel: `Beitrag ${id}`,
  thema: "sonstiges",
  text: "Text",
  erstelltAm: "2026-11-04T10:00:00Z",
  bearbeitetAm: null,
  autorId: "u-2",
  inhalt: null,
  titelbild: null,
  autor: { id: "u-2", vorname: "Lisa", nachname: "Müller", studiengang: "MMK", anfangsjahr: 2021, stadt: null, beruf: null, kurzvorstellung: null, interessen: [], linkedin: null, instagram: null, fotoAdresse: null },
  ...werte,
})

describe("BeitragsVorschau", () => {
  it("zeigt Thema, Titel, Autor:in und Datum und verlinkt die Beiträge (PROJ-5 AC-16)", () => {
    render(<BeitragsVorschau beitraege={[beitrag("1"), beitrag("2", { autor: null })]} />)
    const bereich = within(screen.getByRole("region", { name: "Neueste Beiträge" }))
    const erster = bereich.getByRole("link", { name: /Beitrag 1/ })
    expect(erster).toHaveAttribute("href", "/dashboard/beitraege/1")
    expect(erster).toHaveTextContent("Sonstiges")
    expect(erster).toHaveTextContent("Lisa Müller · 4. Nov. 2026")
    expect(bereich.getByRole("link", { name: /Beitrag 2/ })).toHaveTextContent("Ehemaliges Mitglied")
    expect(bereich.getByRole("link", { name: "Alle Beiträge" })).toHaveAttribute("href", "/dashboard/beitraege")
  })

  it("lädt ohne Beiträge zum ersten Beitrag ein", () => {
    render(<BeitragsVorschau beitraege={[]} />)
    expect(screen.getByRole("link", { name: "Beitrag schreiben" })).toHaveAttribute("href", "/dashboard/beitraege/neu")
  })
})
