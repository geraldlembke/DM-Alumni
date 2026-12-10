import { render } from "@testing-library/react"
import { Rueckmeldung } from "./rueckmeldung"

const m = vi.hoisted(() => ({ suche: "", replace: vi.fn(), success: vi.fn() }))
vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(m.suche),
  usePathname: () => "/",
  useRouter: () => ({ replace: m.replace }),
}))
vi.mock("sonner", () => ({ toast: { success: m.success } }))

describe("Rueckmeldung", () => {
  beforeEach(() => {
    m.replace.mockReset()
    m.success.mockReset()
  })

  it("zeigt nach dem Abmelden eine Bestätigung und räumt die Adresse auf (AC-7)", () => {
    m.suche = "hinweis=abgemeldet"
    render(<Rueckmeldung />)
    expect(m.success).toHaveBeenCalledWith("Du bist abgemeldet.", { id: "hinweis-abgemeldet" })
    expect(m.replace).toHaveBeenCalledWith("/", { scroll: false })
  })

  it("behält andere Parameter", () => {
    m.suche = "hinweis=geloescht&x=1"
    render(<Rueckmeldung />)
    expect(m.success).toHaveBeenCalledWith("Dein Konto ist gelöscht.", { id: "hinweis-geloescht" })
    expect(m.replace).toHaveBeenCalledWith("/?x=1", { scroll: false })
  })

  it("begrüßt nach der E-Mail-Bestätigung und bestätigt ein neues Passwort (PROJ-5 AC-9)", () => {
    m.suche = "hinweis=willkommen"
    render(<Rueckmeldung />)
    expect(m.success).toHaveBeenCalledWith("Willkommen bei digital.connect! Deine E-Mail-Adresse ist bestätigt.", {
      id: "hinweis-willkommen",
    })
    m.suche = "hinweis=passwort"
    render(<Rueckmeldung />)
    expect(m.success).toHaveBeenCalledWith("Dein neues Passwort ist gespeichert.", { id: "hinweis-passwort" })
  })

  it("bestätigt das gespeicherte Profil (PROJ-4 AC-4)", () => {
    m.suche = "hinweis=profil-gespeichert"
    render(<Rueckmeldung />)
    expect(m.success).toHaveBeenCalledWith("Profil gespeichert.", { id: "hinweis-profil-gespeichert" })
  })

  it("begrüßt nach dem ersten Anlegen des Profils auf der Übersicht (PROJ-4 AC-25)", () => {
    m.suche = "hinweis=profil-angelegt"
    render(<Rueckmeldung />)
    expect(m.success).toHaveBeenCalledWith("Profil angelegt – willkommen in deiner Übersicht!", { id: "hinweis-profil-angelegt" })
  })

  it("bestätigt Veröffentlichen, Speichern und Löschen von Beiträgen (PROJ-9 AC-4, AC-6)", () => {
    for (const [hinweis, text] of [
      ["beitrag-veroeffentlicht", "Beitrag veröffentlicht."],
      ["beitrag-gespeichert", "Änderungen gespeichert."],
      ["beitrag-geloescht", "Beitrag gelöscht."],
    ]) {
      m.suche = `hinweis=${hinweis}`
      render(<Rueckmeldung />)
      expect(m.success).toHaveBeenCalledWith(text, { id: `hinweis-${hinweis}` })
    }
  })

  it("ignoriert unbekannte Hinweise", () => {
    m.suche = "hinweis=irgendwas"
    render(<Rueckmeldung />)
    expect(m.success).not.toHaveBeenCalled()
    expect(m.replace).not.toHaveBeenCalled()
  })
})
