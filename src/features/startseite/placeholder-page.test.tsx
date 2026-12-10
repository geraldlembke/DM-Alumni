import { render, screen } from "@testing-library/react"
import { PlaceholderPage } from "./placeholder-page"

// The header reads the session on the server (async); here the logged-out variant stands in for it.
vi.mock("server-only", () => ({}))
vi.mock("@/lib/supabase/abmelden", () => ({ abmelden: vi.fn() }))
vi.mock("@/components/site-header", async () => {
  const { KopfzeileAusgeloggt } = await import("@/components/kopfzeile")
  return { SiteHeader: KopfzeileAusgeloggt }
})

describe("PlaceholderPage", () => {
  it("zeigt Titel, Hinweis und Weg zurück", () => {
    render(<PlaceholderPage titel="Impressum" />)
    expect(screen.getByRole("heading", { level: 1, name: "Impressum" })).toBeInTheDocument()
    expect(screen.getByText("Diese Seite folgt in Kürze.")).toBeInTheDocument()
    expect(screen.getByRole("link", { name: "Zurück zur Startseite" })).toHaveAttribute("href", "/")
  })
})
