import { act, fireEvent, render, screen, within } from "@testing-library/react"
import { GruppeLoeschenDialog } from "./gruppe-loeschen-dialog"

const m = vi.hoisted(() => ({ loeschen: vi.fn() }))
vi.mock("./chats.actions", () => ({ gruppeLoeschen: m.loeschen }))

beforeEach(() => m.loeschen.mockReset())

describe("GruppeLoeschenDialog (AC-26)", () => {
  it("fragt deutlich nach und löscht erst nach dem Bestätigen", async () => {
    m.loeschen.mockResolvedValue(undefined)
    render(<GruppeLoeschenDialog chatId="g1" gruppenName="MMK 2023" />)
    fireEvent.click(screen.getByRole("button", { name: "Gruppe löschen" }))
    const frage = await screen.findByRole("alertdialog", { name: "Gruppe endgültig löschen?" })
    expect(frage).toHaveTextContent("„MMK 2023“ und alle Nachrichten verschwinden für alle Mitglieder")
    expect(m.loeschen).not.toHaveBeenCalled()
    await act(async () => fireEvent.click(within(frage).getByRole("button", { name: "Endgültig löschen" })))
    expect(m.loeschen).toHaveBeenCalledWith("g1")
  })

  it("ändert nichts bei „Abbrechen“ und zeigt Fehler im Dialog", async () => {
    render(<GruppeLoeschenDialog chatId="g1" gruppenName="MMK 2023" />)
    fireEvent.click(screen.getByRole("button", { name: "Gruppe löschen" }))
    fireEvent.click(within(await screen.findByRole("alertdialog")).getByRole("button", { name: "Abbrechen" }))
    expect(m.loeschen).not.toHaveBeenCalled()
    m.loeschen.mockResolvedValue({ status: "fehler", meldung: "Das geht hier leider nicht." })
    fireEvent.click(screen.getByRole("button", { name: "Gruppe löschen" }))
    const frage = await screen.findByRole("alertdialog")
    await act(async () => fireEvent.click(within(frage).getByRole("button", { name: "Endgültig löschen" })))
    expect(within(frage).getByRole("alert")).toHaveTextContent("Das geht hier leider nicht.")
  })
})
