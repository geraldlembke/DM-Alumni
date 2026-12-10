import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { GruppeErstellenDialog } from "./gruppe-erstellen-dialog"
import { MELDUNGEN_CHAT } from "./chats.schema"

const m = vi.hoisted(() => ({ erstellen: vi.fn() }))
vi.mock("./chats.actions", () => ({ gruppeErstellen: m.erstellen }))

beforeEach(() => {
  m.erstellen.mockReset()
})

async function ausfuellen() {
  fireEvent.click(screen.getByRole("button", { name: "Neue Gruppe erstellen" }))
  const dialog = within(await screen.findByRole("dialog", { name: "Neue Gruppe erstellen" }))
  fireEvent.change(dialog.getByLabelText(/^Gruppenname/), { target: { value: "Medienprojekte" } })
  fireEvent.change(dialog.getByLabelText(/^Beschreibung/), { target: { value: "Wir tauschen Projekte aus." } })
  fireEvent.change(dialog.getByLabelText(/^Kategorie/), { target: { value: "karriere" } })
  fireEvent.click(dialog.getByLabelText(/Privat/))
  return dialog
}

// PROJ-7 BUG-5: after an error from the server every entry stays (EC-9).
describe("GruppeErstellenDialog", () => {
  it("behält nach einem Fehler vom Server alle Eingaben", async () => {
    m.erstellen.mockResolvedValue({ status: "fehler", feldFehler: { name: MELDUNGEN_CHAT.nameVergeben } })
    render(<GruppeErstellenDialog />)
    const dialog = await ausfuellen()
    await act(async () => fireEvent.click(dialog.getByRole("button", { name: "Erstellen" })))
    await waitFor(() => expect(m.erstellen).toHaveBeenCalled())
    expect(await dialog.findByText(MELDUNGEN_CHAT.nameVergeben)).toBeInTheDocument()
    expect(dialog.getByLabelText(/^Gruppenname/)).toHaveValue("Medienprojekte")
    expect(dialog.getByLabelText(/^Beschreibung/)).toHaveValue("Wir tauschen Projekte aus.")
    expect(dialog.getByLabelText(/^Kategorie/)).toHaveValue("karriere")
    expect(dialog.getByRole("radio", { name: /Privat/ })).toBeChecked()
    const daten = m.erstellen.mock.calls[0]![1] as FormData
    expect(daten.get("name")).toBe("Medienprojekte")
    expect(daten.get("sichtbarkeit")).toBe("privat")
  })

  it("behält bei einem Netzfehler die Eingaben und sagt, was los ist", async () => {
    m.erstellen.mockRejectedValue(new TypeError("Failed to fetch"))
    render(<GruppeErstellenDialog />)
    const dialog = await ausfuellen()
    await act(async () => fireEvent.click(dialog.getByRole("button", { name: "Erstellen" })))
    expect(await dialog.findByText(/Keine Verbindung/)).toBeInTheDocument()
    expect(dialog.getByLabelText(/^Gruppenname/)).toHaveValue("Medienprojekte")
  })

  it("prüft die Mindestlänge des Namens schon im Browser wie der Server (3 Zeichen)", async () => {
    render(<GruppeErstellenDialog />)
    fireEvent.click(screen.getByRole("button", { name: "Neue Gruppe erstellen" }))
    const name = within(await screen.findByRole("dialog")).getByLabelText(/^Gruppenname/)
    expect(name).toHaveAttribute("minlength", "3")
    expect(name).toHaveAttribute("maxlength", "60")
  })

  it("sendet per POST, nie als GET mit den Eingaben in der Adresse", async () => {
    render(<GruppeErstellenDialog />)
    fireEvent.click(screen.getByRole("button", { name: "Neue Gruppe erstellen" }))
    const dialog = await screen.findByRole("dialog")
    expect(dialog.querySelector("form")).toHaveAttribute("method", "post")
  })
})
