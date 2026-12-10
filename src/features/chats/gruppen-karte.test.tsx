import { render } from "@testing-library/react"
import type { GruppeKurz } from "./chats.rules"
import type { Kategorie } from "./chats.schema"
import { GruppenKarte } from "./gruppen-karte"

vi.mock("./chats.actions", () => ({ gruppeBeitreten: vi.fn() }))

const gruppe = (kategorie: Kategorie): GruppeKurz => ({
  id: kategorie,
  name: `Gruppe ${kategorie}`,
  beschreibung: null,
  kategorie,
  sichtbarkeit: "offen",
  mitglieder: 3,
  meinStatus: "keiner",
  bildAdresse: null,
})

/** The category area that stands in for a missing group image (AC-27). */
function flaeche(kategorie: Kategorie) {
  const { container, unmount } = render(<GruppenKarte gruppe={gruppe(kategorie)} onHinweis={vi.fn()} />)
  const klassen = container.querySelector("article > div[aria-hidden]")!.className
  unmount()
  return klassen
}

describe("GruppenKarte", () => {
  it("zeigt ohne Gruppenbild keine schwarze Fläche, die Kategorien bleiben unterscheidbar (BUG-26)", () => {
    const kategorien: Kategorie[] = ["studium", "karriere", "regionen", "interessen"]
    const flaechen = kategorien.map(flaeche)
    for (const klassen of flaechen) expect(klassen).not.toMatch(/\bbg-(foreground|black)\b/)
    expect(new Set(flaechen).size).toBe(kategorien.length)
  })
})
