import { render, screen } from "@testing-library/react"
import NichtGefunden from "./not-found"

// The header reads the session on the server (async); here the logged-out variant stands in for it.
vi.mock("server-only", () => ({}))
vi.mock("@/lib/supabase/abmelden", () => ({ abmelden: vi.fn() }))
vi.mock("@/components/site-header", async () => {
  const { KopfzeileAusgeloggt } = await import("@/components/kopfzeile")
  return { SiteHeader: KopfzeileAusgeloggt }
})

// PROJ-3 BUG-1: German 404 inside the shell, with a way back to the start page.
describe("Seite nicht gefunden", () => {
  it("ist deutsch, hat Kopf- und Fußzeile und das Sprungziel #inhalt", () => {
    render(<NichtGefunden />)
    expect(screen.getByRole("banner")).toBeInTheDocument()
    expect(screen.getByRole("main")).toHaveAttribute("id", "inhalt")
    expect(screen.getByRole("contentinfo")).toBeInTheDocument()
    expect(screen.getByRole("heading", { level: 1, name: "Seite nicht gefunden" })).toBeInTheDocument()
  })

  it("führt mit einem Klick zur Startseite", () => {
    render(<NichtGefunden />)
    expect(screen.getByRole("link", { name: /Zur Startseite/ })).toHaveAttribute("href", "/")
  })
})
