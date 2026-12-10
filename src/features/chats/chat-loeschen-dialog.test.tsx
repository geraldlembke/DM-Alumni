import { act, fireEvent, render, screen, within } from "@testing-library/react"
import { ChatLoeschenDialog } from "./chat-loeschen-dialog"

const m = vi.hoisted(() => ({ loeschen: vi.fn() }))
vi.mock("./chats.actions", () => ({ chatLoeschen: m.loeschen }))

beforeEach(() => m.loeschen.mockReset())

describe("ChatLoeschenDialog (AC-32)", () => {
  it("sagt, dass der Verlauf nur bei mir verschwindet, und löscht erst nach dem Bestätigen", async () => {
    m.loeschen.mockResolvedValue(undefined)
    render(<ChatLoeschenDialog offen onOffen={vi.fn()} chatId="c1" partnerName="Lisa Müller" />)
    const frage = screen.getByRole("alertdialog", { name: "Chat löschen?" })
    expect(frage).toHaveTextContent("Der Verlauf verschwindet nur bei dir. Lisa Müller behält ihn.")
    expect(m.loeschen).not.toHaveBeenCalled()
    await act(async () => fireEvent.click(within(frage).getByRole("button", { name: "Chat löschen" })))
    expect(m.loeschen).toHaveBeenCalledWith("c1")
  })

  it("schließt bei „Abbrechen“ ohne Löschen und zeigt Fehler im Dialog", async () => {
    const onOffen = vi.fn()
    render(<ChatLoeschenDialog offen onOffen={onOffen} chatId="c1" partnerName="Lisa Müller" />)
    fireEvent.click(screen.getByRole("button", { name: "Abbrechen" }))
    expect(onOffen).toHaveBeenCalledWith(false)
    expect(m.loeschen).not.toHaveBeenCalled()
    m.loeschen.mockResolvedValue({ status: "fehler", meldung: "Das geht hier leider nicht." })
    const frage = screen.getByRole("alertdialog")
    await act(async () => fireEvent.click(within(frage).getByRole("button", { name: "Chat löschen" })))
    expect(within(frage).getByRole("alert")).toHaveTextContent("Das geht hier leider nicht.")
  })
})
