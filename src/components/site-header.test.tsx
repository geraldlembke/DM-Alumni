import { render, screen, within } from "@testing-library/react"
import { SiteHeader } from "./site-header"

const m = vi.hoisted(() => ({ nutzer: null as null | { id: string; email: string }, pfad: "/dashboard" }))
vi.mock("server-only", () => ({}))
vi.mock("@/lib/supabase/nutzer", () => ({ angemeldeterNutzer: async () => m.nutzer }))
vi.mock("@/lib/supabase/abmelden", () => ({ abmelden: vi.fn() }))
vi.mock("@/lib/supabase/profilfoto", () => ({ kopfzeilenProfil: async () => ({ initialen: "LW", fotoAdresse: null }) }))
vi.mock("next/navigation", () => ({ usePathname: () => m.pfad }))

async function kopfzeile() {
  render(await SiteHeader())
  return screen.getByRole("banner")
}

describe("SiteHeader", () => {
  it("zeigt Ausgeloggten Logo, Anmelden und Registrieren; das Logo führt zur Startseite (AC-1, AC-4)", async () => {
    m.nutzer = null
    const kopf = within(await kopfzeile())
    const logo = kopf.getByRole("link", { name: "digital.connect – zur Startseite" })
    expect(logo).toHaveAttribute("href", "/")
    // The wordmark: black text, the dot in red.
    expect(logo).toHaveTextContent("digital.connect")
    expect(logo.querySelector(".text-primary")).toHaveTextContent(".")
    expect(kopf.getByRole("link", { name: "Anmelden" })).toHaveAttribute("href", "/anmelden")
    expect(kopf.getByRole("link", { name: "Registrieren" })).toHaveAttribute("href", "/registrieren")
    expect(kopf.queryByRole("navigation", { name: "Hauptnavigation" })).toBeNull()
  })

  it("zeigt Eingeloggten nur Logo und Profilkreis, ohne Hauptnavigation und ohne Menü-Button (AC-2, AC-4, AC-18)", async () => {
    m.nutzer = { id: "u-1", email: "lea@web.de" }
    m.pfad = "/dashboard"
    const kopf = within(await kopfzeile())
    expect(kopf.getByRole("link", { name: "digital.connect – zum Dashboard" })).toHaveAttribute("href", "/dashboard")
    const profil = kopf.getByRole("link", { name: "Mein Profil" })
    expect(profil).toHaveAttribute("href", "/profil")
    expect(profil).toHaveTextContent("LW")
    expect(profil).not.toHaveAttribute("aria-current")
    expect(kopf.getAllByRole("link")).toHaveLength(2)
    expect(kopf.queryByRole("navigation", { name: "Hauptnavigation" })).toBeNull()
    expect(kopf.queryByRole("button", { name: "Menü" })).toBeNull()
    expect(kopf.queryByRole("link", { name: "Anmelden" })).toBeNull()
  })

  it("markiert den Profilkreis auf „Mein Profil“ und darunter als aktuelle Seite (AC-17)", async () => {
    m.nutzer = { id: "u-1", email: "lea@web.de" }
    for (const pfad of ["/profil", "/profil/bearbeiten"]) {
      m.pfad = pfad
      const kopf = within(await kopfzeile())
      expect(kopf.getByRole("link", { name: "Mein Profil" })).toHaveAttribute("aria-current", "page")
      document.body.innerHTML = ""
    }
  })
})
