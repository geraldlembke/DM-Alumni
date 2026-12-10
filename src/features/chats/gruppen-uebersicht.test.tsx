import { act, fireEvent, render, screen, within } from "@testing-library/react"
import { gruppenFilter } from "./chats.schema"
import type { GruppeKurz } from "./chats.rules"
import { GruppenUebersicht } from "./gruppen-uebersicht"

const m = vi.hoisted(() => ({ replace: vi.fn(), beitreten: vi.fn(), erstellen: vi.fn() }))
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: m.replace }), usePathname: () => "/dashboard/gruppenchats" }))
vi.mock("./chats.actions", () => ({ gruppeBeitreten: m.beitreten, gruppeErstellen: m.erstellen }))

const gruppen: GruppeKurz[] = [
  { id: "1", name: "MMK Jahrgang 2023", beschreibung: null, kategorie: "studium", sichtbarkeit: "offen", mitglieder: 52, meinStatus: "dabei", bildAdresse: "https://signiert/gruppenbilder/1/b.webp" },
  { id: "2", name: "Freelance Talk", beschreibung: "Selbstständig", kategorie: "karriere", sichtbarkeit: "privat", mitglieder: 34, meinStatus: "keiner", bildAdresse: null },
  { id: "3", name: "Kreativ Austausch", beschreibung: null, kategorie: "interessen", sichtbarkeit: "offen", mitglieder: 1, meinStatus: "keiner", bildAdresse: null },
  { id: "4", name: "Alumni Events", beschreibung: null, kategorie: "regionen", sichtbarkeit: "privat", mitglieder: 63, meinStatus: "angefragt", bildAdresse: null },
]

function zeige(filter: Record<string, string> = {}) {
  render(<GruppenUebersicht gruppen={gruppen} filter={gruppenFilter.parse(filter)} />)
}

beforeEach(() => Object.values(m).forEach((f) => f.mockReset()))

describe("GruppenUebersicht", () => {
  it("zeigt Karten mit Name, Schloss, Mitgliederzahl und passendem Knopf (AC-17, AC-21)", () => {
    zeige()
    const karte = (name: string) => within(screen.getByRole("article", { name: new RegExp(name) }))
    expect(karte("MMK Jahrgang 2023").getByRole("link", { name: "Öffnen" })).toHaveAttribute("href", "/dashboard/gruppenchats/1")
    expect(karte("Freelance Talk").getByText("(privat)")).toBeInTheDocument()
    expect(karte("Freelance Talk").getByText(/34 Mitglieder/)).toBeInTheDocument()
    expect(karte("Freelance Talk").getByRole("button", { name: "Anfragen" })).toBeEnabled()
    expect(karte("Kreativ Austausch").getByText(/1 Mitglied$/)).toBeInTheDocument()
    expect(karte("Kreativ Austausch").getByRole("button", { name: "Beitreten" })).toBeInTheDocument()
    expect(karte("Alumni Events").getByRole("button", { name: "Angefragt" })).toBeDisabled()
  })

  it("filtert nach Reiter und Kategorie über die Adresse (AC-18)", () => {
    zeige({ reiter: "meine" })
    expect(screen.getAllByRole("article")).toHaveLength(1)
    fireEvent.click(screen.getByRole("button", { name: "Karriere" }))
    expect(m.replace).toHaveBeenCalledWith("/dashboard/gruppenchats?reiter=meine&kategorie=karriere", { scroll: false })
  })

  it("zeigt ohne Treffer „Filter zurücksetzen“ (AC-18)", () => {
    zeige({ kategorie: "karriere", reiter: "meine" })
    fireEvent.click(screen.getByRole("button", { name: "Filter zurücksetzen" }))
    expect(m.replace).toHaveBeenCalledWith("/dashboard/gruppenchats", { scroll: false })
  })

  it("schickt eine Anfrage und bestätigt sie (AC-20)", async () => {
    m.beitreten.mockResolvedValue({ status: "erfolg", meldung: "Deine Anfrage ist verschickt." })
    zeige()
    await act(async () => fireEvent.click(within(screen.getByRole("article", { name: /Freelance Talk/ })).getByRole("button", { name: "Anfragen" })))
    expect(m.beitreten).toHaveBeenCalledWith("2")
    expect(await screen.findByRole("status")).toHaveTextContent("Deine Anfrage ist verschickt.")
  })

  it("zeigt die Rückmeldung auf einer hellen Fläche, nicht auf Schwarz (BUG-26)", async () => {
    m.beitreten.mockResolvedValue({ status: "erfolg", meldung: "Deine Anfrage ist verschickt." })
    zeige()
    await act(async () => fireEvent.click(within(screen.getByRole("article", { name: /Freelance Talk/ })).getByRole("button", { name: "Anfragen" })))
    const status = await screen.findByRole("status")
    expect(status.className).not.toMatch(/\bbg-(foreground|black)\b/)
    expect(status).toHaveClass("bg-muted")
  })

  it("öffnet den Dialog „Neue Gruppe erstellen“ mit Pflichtfeldern und Abbrechen (AC-16)", async () => {
    zeige()
    fireEvent.click(screen.getByRole("button", { name: "Neue Gruppe erstellen" }))
    const dialog = await screen.findByRole("dialog", { name: "Neue Gruppe erstellen" })
    expect(within(dialog).getByLabelText(/^Gruppenname/)).toBeRequired()
    expect(within(dialog).getByLabelText(/^Kategorie/)).toBeRequired()
    expect(within(dialog).getByRole("radio", { name: /Offen/ })).toBeChecked()
    fireEvent.click(within(dialog).getByRole("button", { name: "Abbrechen" }))
    expect(screen.queryByRole("dialog")).toBeNull()
  })

  it("zeigt das Gruppenbild auf der Karte, sonst die Kategorie-Fläche (AC-27)", () => {
    zeige()
    const mitBild = screen.getByRole("article", { name: /MMK Jahrgang 2023/ })
    expect(mitBild.querySelector("img")).toHaveAttribute("src", "https://signiert/gruppenbilder/1/b.webp")
    expect(screen.getByRole("article", { name: /Freelance Talk/ }).querySelector("img")).toBeNull()
  })

  it("schickt beim Erstellen das gewählte Bild mit und nennt den Hinweis zu Rechten (AC-27, AC-29)", async () => {
    URL.createObjectURL = vi.fn(() => "blob:neu")
    m.erstellen.mockResolvedValue({ status: "fehler", meldung: "Testabbruch" })
    zeige()
    fireEvent.click(screen.getByRole("button", { name: "Neue Gruppe erstellen" }))
    const dialog = await screen.findByRole("dialog", { name: "Neue Gruppe erstellen" })
    expect(dialog).toHaveTextContent("Personen nur mit ihrem Einverständnis")
    const bild = new File(["x"], "team.jpg", { type: "image/jpeg" })
    fireEvent.change(dialog.querySelector<HTMLInputElement>("#neues-gruppenbild")!, { target: { files: [bild] } })
    fireEvent.click(within(await screen.findByRole("dialog", { name: "Ausschnitt wählen" })).getByRole("button", { name: "Übernehmen" }))
    fireEvent.change(within(dialog).getByLabelText(/^Gruppenname/), { target: { value: "Medienprojekte" } })
    await act(async () => fireEvent.submit(dialog.querySelector("form")!))
    const daten = m.erstellen.mock.calls[0]![1] as FormData
    expect((daten.get("bild") as File).name).toBe("team.jpg")
    expect(daten.get("name")).toBe("Medienprojekte")
  })
})
