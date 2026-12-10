import { act, fireEvent, render, screen } from "@testing-library/react"
import { ChatHinweis } from "./chat-hinweis"

const m = vi.hoisted(() => ({ refresh: vi.fn(), bestaetigen: vi.fn(), oeffnen: vi.fn(), mit: null as string | null }))
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: m.refresh }), useSearchParams: () => new URLSearchParams(m.mit ? { mit: m.mit } : {}) }))
vi.mock("./chats.actions", () => ({ chatHinweisBestaetigen: m.bestaetigen, einzelchatOeffnen: m.oeffnen }))

beforeEach(() => {
  m.refresh.mockReset()
  m.bestaetigen.mockReset()
  m.oeffnen.mockReset()
  m.mit = null
})

describe("ChatHinweis (AC-35, AC-36, EC-19, EC-20)", () => {
  it("sagt, dass Chats nicht Ende-zu-Ende verschlüsselt sind und was man nicht teilen soll", () => {
    render(<ChatHinweis />)
    expect(screen.getByRole("heading", { name: "Bevor du chattest" })).toBeInTheDocument()
    expect(screen.getByText(/nicht Ende-zu-Ende verschlüsselt/)).toBeInTheDocument()
    expect(screen.getByText(/keine Bankverbindungen, Passwörter, Ausweis- oder Gesundheitsdaten/)).toBeInTheDocument()
    expect(screen.getByRole("link", { name: "Datenschutzerklärung" })).toHaveAttribute("href", "/datenschutz")
  })

  it("speichert die Bestätigung und öffnet dann die Chats", async () => {
    m.bestaetigen.mockResolvedValue({ status: "erfolg" })
    render(<ChatHinweis />)
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Verstanden, weiter" })))
    expect(m.bestaetigen).toHaveBeenCalled()
    expect(m.refresh).toHaveBeenCalled()
  })

  it("öffnet nach dem Bestätigen den Chat, für den man gekommen ist (EC-20)", async () => {
    m.mit = "u-2"
    m.bestaetigen.mockResolvedValue({ status: "erfolg" })
    render(<ChatHinweis />)
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Verstanden, weiter" })))
    expect(m.oeffnen).toHaveBeenCalledWith("u-2")
  })

  it("bleibt bei einem Fehler stehen und sagt es (EC-19)", async () => {
    m.bestaetigen.mockResolvedValue({ status: "fehler", meldung: "Das hat nicht geklappt. Bitte versuch es noch einmal." })
    render(<ChatHinweis />)
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Verstanden, weiter" })))
    expect(screen.getByRole("alert")).toHaveTextContent("Das hat nicht geklappt")
    expect(m.refresh).not.toHaveBeenCalled()
  })
})
