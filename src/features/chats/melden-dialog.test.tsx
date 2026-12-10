import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { MeldenDialog } from "./melden-dialog"

const m = vi.hoisted(() => ({ melden: vi.fn() }))
vi.mock("./chats.actions", () => ({ personMelden: m.melden }))

beforeEach(() => {
  m.melden.mockReset()
})

function zeige() {
  render(<MeldenDialog offen onOffen={vi.fn()} chatId="c-1" gemeldet={{ id: "u-2", name: "Max Muster" }} />)
  return within(screen.getByRole("dialog", { name: "Max Muster melden" }))
}

// PROJ-7 BUG-5: the reason stays after an error from the server.
describe("MeldenDialog", () => {
  it("behält den Grund nach einem Fehler vom Server", async () => {
    m.melden.mockResolvedValue({ status: "fehler", meldung: "Das hat gerade nicht geklappt." })
    const dialog = zeige()
    fireEvent.change(dialog.getByLabelText(/^Was ist passiert/), { target: { value: "Schickt mir dauernd Werbung." } })
    await act(async () => fireEvent.click(dialog.getByRole("button", { name: "Melden" })))
    await waitFor(() => expect(m.melden).toHaveBeenCalled())
    expect(await dialog.findByText("Das hat gerade nicht geklappt.")).toBeInTheDocument()
    expect(dialog.getByLabelText(/^Was ist passiert/)).toHaveValue("Schickt mir dauernd Werbung.")
    const daten = m.melden.mock.calls[0]![1] as FormData
    expect(daten.get("chatId")).toBe("c-1")
    expect(daten.get("gemeldetId")).toBe("u-2")
  })

  it("behält den Grund bei einem Netzfehler", async () => {
    m.melden.mockRejectedValue(new TypeError("Failed to fetch"))
    const dialog = zeige()
    fireEvent.change(dialog.getByLabelText(/^Was ist passiert/), { target: { value: "Schickt mir dauernd Werbung." } })
    await act(async () => fireEvent.click(dialog.getByRole("button", { name: "Melden" })))
    expect(await dialog.findByText(/Keine Verbindung/)).toBeInTheDocument()
    expect(dialog.getByLabelText(/^Was ist passiert/)).toHaveValue("Schickt mir dauernd Werbung.")
  })

  it("prüft die Länge des Grundes schon im Browser wie der Server (10 bis 500 Zeichen) und sendet per POST", () => {
    const dialog = zeige()
    const grund = dialog.getByLabelText(/^Was ist passiert/)
    expect(grund).toHaveAttribute("minlength", "10")
    expect(grund).toHaveAttribute("maxlength", "500")
    expect(grund.closest("form")).toHaveAttribute("method", "post")
  })
})
