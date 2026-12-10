import { render, screen, within } from "@testing-library/react"
import Home from "./page"

// The header reads the session on the server (async); here the logged-out variant stands in for it.
vi.mock("server-only", () => ({}))
vi.mock("@/lib/supabase/abmelden", () => ({ abmelden: vi.fn() }))
vi.mock("@/components/site-header", async () => {
  const { KopfzeileAusgeloggt } = await import("@/components/kopfzeile")
  return { SiteHeader: KopfzeileAusgeloggt }
})

describe("Startseite", () => {
  it("hat die Landmarks banner, main und contentinfo", () => {
    render(<Home />)
    expect(screen.getByRole("banner")).toBeInTheDocument()
    expect(screen.getByRole("main")).toHaveAttribute("id", "inhalt")
    expect(screen.getByRole("contentinfo")).toBeInTheDocument()
  })

  it("hat genau eine h1 und eine h2 je Abschnitt in der Reihenfolge der Seite", () => {
    render(<Home />)
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1)
    const h2 = screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent)
    expect(h2).toEqual([
      "Was dich erwartet",
      "So geht's",
      "Häufige Fragen",
      "Dabei sein",
    ])
  })

  it("beschreibt jedes Bild und Video für Screenreader", () => {
    const { container } = render(<Home />)
    const medien = [...screen.queryAllByRole("img"), ...container.querySelectorAll("video")]
    expect(medien.length).toBeGreaterThan(0)
    medien.forEach((m) => expect(m).toHaveAccessibleName())
  })

  it("gibt Fremden keine Einblicke ins Netzwerk: keine Demo-Inhalte, Mitgliederzahlen, Jobs oder Stories", () => {
    const { container } = render(<Home />)
    expect(container.querySelector("[data-demo]")).toBeNull()
    const text = container.textContent!
    // "Was dich erwartet" may name what members get (e.g. Alumni-Stories) – it must not show any of it.
    expect(text).not.toMatch(/Demo|\+1\.240|offene Jobs|Tom Krause|Jana Becker|Werkstudent/)
  })

  it("führt jeden Registrieren-Weg zu /registrieren und Anmelden zu /anmelden", () => {
    render(<Home />)
    expect(within(screen.getByRole("banner")).getByRole("link", { name: "Anmelden" })).toHaveAttribute("href", "/anmelden")
    const zurRegistrierung = ["Registrieren", "Profil anlegen", "Jetzt registrieren"]
    for (const name of zurRegistrierung) {
      screen.getAllByRole("link", { name }).forEach((l) => expect(l).toHaveAttribute("href", "/registrieren"))
    }
  })

  it("hat nur Links mit einem echten Ziel und Anker, die es auf der Seite gibt", () => {
    const { container } = render(<Home />)
    const ziele = ["/", "/anmelden", "/registrieren", "/kontakt", "/impressum", "/datenschutz", "/#faq"]
    screen.getAllByRole("link").forEach((l) => {
      const href = l.getAttribute("href")!
      if (href.startsWith("#")) expect(container.querySelector(href)).not.toBeNull()
      else if (href.startsWith("https://")) expect(href).toContain("mannheim.dhbw.de")
      else expect(ziele).toContain(href)
    })
  })

  it("enthält keinen Studiengang-Bereich, keine Mitgliedersuche und kein Formular", () => {
    const { container } = render(<Home />)
    expect(screen.queryByRole("heading", { name: /Studiengänge/ })).toBeNull()
    expect(container.querySelector("form, input, [role='searchbox']")).toBeNull()
  })
})
