import { render, screen } from "@testing-library/react"
import { DashboardSeite, KachelZahlLaden } from "./dashboard-seite"

vi.mock("server-only", () => ({}))
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }))
const m = vi.hoisted(() => ({ beitraegeFehler: false }))
vi.mock("@/features/chats/chats.data", () => ({
  chatKennzahlen: async () => ({ aktiveChats: 3, gruppenchats: 2, mitglieder: 41 }),
}))
vi.mock("@/features/wissen/wissen.data", () => ({
  neuesteBeitraege: async () => [],
  anzahlBeitraege: async () => {
    if (m.beitraegeFehler) throw new Error("kaputt")
    return 1
  },
}))

describe("DashboardSeite", () => {
  it("begrüßt mit dem Vornamen und zeigt bei vollständigem Profil keinen Hinweis (AC-1, AC-6)", () => {
    render(<DashboardSeite profil={{ vorname: "Lea", vollstaendig: true }} />)
    expect(screen.getByRole("heading", { level: 1, name: "Willkommen zurück, Lea!" })).toBeInTheDocument()
    const text = screen.getByText("Schön, dass du da bist. Hier findest du Mitglieder, Chats und Beiträge.")
    expect(text).not.toHaveClass("max-w-[46ch]")
    expect(text).toHaveClass("md:whitespace-nowrap")
    expect(screen.queryByText("Neuigkeiten aus dem Netzwerk")).toBeNull()
    expect(screen.queryByRole("link", { name: "Profil vervollständigen" })).toBeNull()
  })

  it("lässt den Namen weg und erinnert an das unvollständige Profil (EC-2, AC-6)", () => {
    render(<DashboardSeite profil={{ vorname: null, vollstaendig: false }} />)
    expect(screen.getByRole("heading", { level: 1, name: "Willkommen zurück!" })).toBeInTheDocument()
    expect(screen.getByRole("link", { name: "Profil vervollständigen" })).toHaveAttribute("href", "/profil")
  })

  it("zeigt die drei Kacheln sofort klickbar, direkt unter der Begrüßung und vor dem Profil-Hinweis (AC-17, AC-18)", () => {
    render(<DashboardSeite profil={{ vorname: "Lea", vollstaendig: false }} />)
    const kachel = screen.getByRole("link", { name: "Mitglieder" })
    expect(kachel).toHaveAttribute("href", "/dashboard/mitglieder")
    expect(screen.getByRole("link", { name: "Beiträge" })).toHaveAttribute("href", "/dashboard/beitraege")
    const hinweis = screen.getByRole("link", { name: "Profil vervollständigen" })
    expect(kachel.compareDocumentPosition(hinweis) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(screen.queryByText("Aktive Chats")).toBeNull()
  })

  it("zeigt einen Lade-Platzhalter, solange die Beiträge laden (AC-7)", () => {
    render(<DashboardSeite profil={{ vorname: "Lea", vollstaendig: true }} />)
    expect(screen.getByRole("status", { name: "Beiträge werden geladen …" })).toBeInTheDocument()
  })

  it("zeigt keine Vorschau der ungelesenen Chats mehr (AC-19)", () => {
    render(<DashboardSeite profil={{ vorname: "Lea", vollstaendig: true }} />)
    expect(screen.queryByRole("status", { name: "Chats werden geladen …" })).toBeNull()
    expect(screen.queryByText(/ungelesen/i)).toBeNull()
  })

  it("lädt die echte Zahl jeder Kachel ohne Demo-Kennzeichnung (AC-17)", async () => {
    render(
      <>
        <p>{await KachelZahlLaden({ bereich: "mitglieder" })}</p>
        <p>{await KachelZahlLaden({ bereich: "chats" })}</p>
        <p>{await KachelZahlLaden({ bereich: "beitraege" })}</p>
      </>
    )
    expect(screen.getByText("41 Mitglieder im Netzwerk")).toBeInTheDocument()
    expect(screen.getByText("3 aktive Chats")).toBeInTheDocument()
    expect(screen.getByText("1 Beitrag im Netzwerk")).toBeInTheDocument()
    expect(screen.queryByText("Demo")).toBeNull()
  })

  it("lässt eine Zahl, die nicht lädt, still weg (AC-18)", async () => {
    m.beitraegeFehler = true
    expect(await KachelZahlLaden({ bereich: "beitraege" })).toBeNull()
    m.beitraegeFehler = false
  })
})
