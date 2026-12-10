import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { ChatListe } from "./chat-liste"
import type { ChatEintrag } from "./chats.data"

const m = vi.hoisted(() => ({ refresh: vi.fn(), finden: vi.fn(), oeffnen: vi.fn() }))
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: m.refresh }) }))
vi.mock("./use-echtzeit", () => ({ useEchtzeit: vi.fn() }))
vi.mock("./chats.actions", () => ({ mitgliederFinden: m.finden, einzelchatOeffnen: m.oeffnen }))

const chats: ChatEintrag[] = [
  { id: "c1", art: "einzel", name: "Lisa Müller", partnerId: "u-2", fotoAdresse: null, letzteNachricht: "Klingt super!", letzteNachrichtAm: new Date().toISOString(), vonMir: false, ungelesen: true, stumm: false },
  { id: "g1", art: "gruppe", name: "MMK Jahrgang 2023", partnerId: null, fotoAdresse: null, letzteNachricht: "Wer ist dabei?", letzteNachrichtAm: null, vonMir: true, ungelesen: false, stumm: false },
]

beforeEach(() => Object.values(m).forEach((f) => f.mockReset()))

describe("ChatListe", () => {
  it("zeigt Unterhaltungen mit Name, letzter Nachricht, Zeit und Ungelesen-Markierung (AC-1, AC-13)", () => {
    render(<ChatListe chats={chats} aktivId="c1" />)
    const liste = within(screen.getByRole("list", { name: "Deine Unterhaltungen" }))
    const lisa = liste.getByRole("link", { name: /Lisa Müller/ })
    expect(lisa).toHaveAttribute("href", "/dashboard/chats/c1")
    expect(lisa).toHaveAttribute("aria-current", "page")
    expect(lisa).toHaveTextContent("Klingt super!")
    expect(lisa).toHaveTextContent("ungelesen")
    expect(liste.getByRole("link", { name: /MMK Jahrgang 2023/ })).toHaveAttribute("href", "/dashboard/gruppenchats/g1")
    expect(liste.getByRole("link", { name: /MMK Jahrgang 2023/ })).toHaveTextContent("Du: Wer ist dabei?")
  })

  it("findet Unterhaltungen unabhängig von Groß- und Kleinschreibung (AC-41)", () => {
    m.finden.mockResolvedValue([])
    render(<ChatListe chats={chats} />)
    const liste = () => within(screen.getByRole("list", { name: "Deine Unterhaltungen" }))
    for (const eingabe of ["lisa", "Lisa", "LISA"]) {
      fireEvent.change(screen.getByRole("searchbox"), { target: { value: eingabe } })
      expect(liste().getByRole("link", { name: /Lisa Müller/ })).toBeInTheDocument()
      expect(liste().queryByRole("link", { name: /MMK Jahrgang/ })).toBeNull()
    }
  })

  it("zeigt ohne Chats einen Leer-Hinweis", () => {
    render(<ChatListe chats={[]} />)
    expect(screen.getByRole("link", { name: "Mitglieder finden" })).toHaveAttribute("href", "/dashboard/mitglieder")
  })

  it("filtert die Liste und findet Mitglieder, mit denen man einen Chat beginnt (AC-15, AC-5)", async () => {
    m.finden.mockResolvedValue([
      { id: "u-2", name: "Lisa Müller", fotoAdresse: null },
      { id: "u-3", name: "Lukas Brandt", fotoAdresse: null },
    ])
    render(<ChatListe chats={chats} />)
    fireEvent.change(screen.getByRole("searchbox", { name: "Personen oder Chats suchen" }), { target: { value: "L" } })
    expect(m.finden).not.toHaveBeenCalled()
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "Lu" } })
    const neu = await screen.findByRole("list", { name: "Mitglieder, mit denen du schreiben kannst" })
    // Lisa already has a chat and is not offered twice.
    expect(within(neu).getAllByRole("button").map((b) => b.textContent)).toEqual(["LBLukas BrandtChat beginnen"])
    await act(async () => fireEvent.click(within(neu).getByRole("button")))
    await waitFor(() => expect(m.oeffnen).toHaveBeenCalledWith("u-3"))
  })

  it("hat kein Plus-Symbol; die Suche sagt, dass man darüber Chats startet (AC-39)", () => {
    render(<ChatListe chats={chats} />)
    expect(screen.queryByRole("button", { name: "Neuer Chat" })).toBeNull()
    expect(screen.getByRole("searchbox", { name: "Personen oder Chats suchen" })).toHaveAttribute(
      "placeholder",
      "Name eingeben, um einen Chat zu starten …"
    )
  })

  it("zeigt bei Gruppen das Gruppenbild, sonst das Gruppen-Symbol (AC-27)", () => {
    const mitBild = chats.map((c) => (c.id === "g1" ? { ...c, fotoAdresse: "https://signiert/gruppenbilder/g1/b.webp" } : c))
    const { container, rerender } = render(<ChatListe chats={mitBild} />)
    expect(container.querySelector('img[src="https://signiert/gruppenbilder/g1/b.webp"]')).not.toBeNull()
    rerender(<ChatListe chats={chats} />)
    expect(container.querySelector('img[src*="gruppenbilder"]')).toBeNull()
  })
})
