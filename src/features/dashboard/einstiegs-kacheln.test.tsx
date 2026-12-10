import { render, screen, within } from "@testing-library/react"
import { EinstiegsKacheln } from "./einstiegs-kacheln"

const zahlen = {
  mitglieder: <span>128 Mitglieder im Netzwerk</span>,
  chats: <span>3 aktive Chats</span>,
  beitraege: null,
}

describe("EinstiegsKacheln", () => {
  it("zeigt Mitglieder, Chats und Beiträge als ganze Links in dieser Reihenfolge (AC-17)", () => {
    render(<EinstiegsKacheln zahlen={zahlen} />)
    const bereich = within(screen.getByRole("region", { name: "Deine Bereiche" }))
    const links = bereich.getAllByRole("link")
    expect(bereich.getByRole("link", { name: "Mitglieder" })).toHaveAttribute("href", "/dashboard/mitglieder")
    expect(bereich.getByRole("link", { name: "Chats" })).toHaveAttribute("href", "/dashboard/chats")
    expect(bereich.getByRole("link", { name: "Beiträge" })).toHaveAttribute("href", "/dashboard/beitraege")
    expect(links.map((l) => l.getAttribute("href"))).toEqual(["/dashboard/mitglieder", "/dashboard/chats", "/dashboard/beitraege"])
  })

  it("beschreibt jede Kachel mit einem Satz und ihrer Zahl (AC-17)", () => {
    render(<EinstiegsKacheln zahlen={zahlen} />)
    expect(screen.getByRole("link", { name: "Mitglieder" })).toHaveAccessibleDescription(
      "Finde Studis und Alumni aus MMK und MPG. 128 Mitglieder im Netzwerk"
    )
    expect(screen.getByRole("link", { name: "Chats" })).toHaveAccessibleDescription(
      "Schreib Mitgliedern direkt oder in Gruppen. 3 aktive Chats"
    )
  })

  it("bleibt ohne Zahl eine klickbare Kachel, ohne Fehlermeldung (AC-18)", () => {
    render(<EinstiegsKacheln zahlen={zahlen} />)
    const beitraege = screen.getByRole("link", { name: "Beiträge" })
    expect(beitraege).toHaveAccessibleDescription("Lies Alumni-Stories und teil dein Wissen.")
    expect(beitraege).not.toHaveTextContent(/Fehler|nicht/)
  })

  it("hat sichtbaren Fokus und einen Hover-Zustand (AC-17)", () => {
    render(<EinstiegsKacheln zahlen={zahlen} />)
    for (const name of ["Mitglieder", "Chats", "Beiträge"]) {
      const link = screen.getByRole("link", { name })
      expect(link.className).toMatch(/focus-visible:ring-2/)
      expect(link.className).toMatch(/hover:/)
    }
  })

  it("hat keine schwarze Kachel (Design-Guide: keine schwarzen Flächen)", () => {
    render(<EinstiegsKacheln zahlen={zahlen} />)
    for (const name of ["Mitglieder", "Chats", "Beiträge"]) {
      expect(screen.getByRole("link", { name })).not.toHaveClass("bg-foreground")
    }
  })

  it("zeigt die Sätze mit voller Deckkraft, damit Weiß auf Rot AA erreicht (BUG-8)", () => {
    render(<EinstiegsKacheln zahlen={zahlen} />)
    for (const satz of ["Finde Studis und Alumni aus MMK und MPG.", "Schreib Mitgliedern direkt oder in Gruppen.", "Lies Alumni-Stories und teil dein Wissen."]) {
      let el: HTMLElement | null = screen.getByText(satz)
      while (el && el.tagName !== "A") {
        expect(el.className).not.toMatch(/(^|\s)opacity-|\/[0-9]+(\s|$)/)
        el = el.parentElement
      }
    }
  })
})
