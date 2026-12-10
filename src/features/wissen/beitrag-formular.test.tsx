import * as React from "react"
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { BeitragFormular } from "./beitrag-formular"

const m = vi.hoisted(() => ({ push: vi.fn(), speichern: vi.fn(), hochladen: vi.fn(), verwerfen: vi.fn() }))
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: m.push }) }))
vi.mock("./wissen.actions", () => ({ beitragSpeichern: m.speichern, beitragsbildHochladen: m.hochladen, beitragsbilderVerwerfen: m.verwerfen }))

beforeEach(() => Object.values(m).forEach((f) => f.mockReset()))

function inhaltFeld() {
  return document.querySelector<HTMLInputElement>('input[name="inhalt"]')!
}

async function editorBereit() {
  await waitFor(() => expect(screen.getByRole("textbox", { name: /^Text/ })).toBeInTheDocument())
}

beforeEach(() => {
  URL.createObjectURL = vi.fn(() => "blob:auswahl")
  URL.revokeObjectURL = vi.fn()
})

describe("BeitragFormular", () => {
  it("bietet genau die fünf Themen an (AC-10)", async () => {
    render(<BeitragFormular />)
    await editorBereit()
    const optionen = within(screen.getByRole("combobox", { name: /^Thema/ })).getAllByRole("option").slice(1).map((o) => o.textContent)
    expect(optionen).toEqual(["Hochschule", "Praxis", "Karriere", "Tipps", "Sonstiges"])
  })

  it("schreibt mit sichtbarer Formatierung: Knöpfe zeigen, was aktiv ist, ohne Vorschau-Reiter (AC-12)", async () => {
    render(<BeitragFormular />)
    await editorBereit()
    expect(screen.queryByRole("tab", { name: "Vorschau" })).toBeNull()
    // Toggling formats needs a real browser selection (jsdom has none); checked in the browser.
    const leiste = screen.getByRole("toolbar", { name: "Text formatieren" })
    for (const name of ["Zwischenüberschrift", "Fett", "Aufzählung", "Nummerierte Liste", "Link einfügen"]) {
      expect(within(leiste).getByRole("button", { name })).toHaveAttribute("aria-pressed", "false")
    }
    expect(within(leiste).getByRole("button", { name: "Bild einfügen" })).toBeInTheDocument()
  })

  it("öffnet ältere Markdown-Beiträge formatiert im Editor", async () => {
    render(<BeitragFormular beitrag={{ id: "b-1", titel: "Mein Weg", thema: "karriere", text: "## Start\n**Fett** und mehr Text hier.", inhalt: null }} />)
    await editorBereit()
    const editor = screen.getByRole("textbox", { name: /^Text/ })
    await waitFor(() => expect(editor.querySelector("h2")).toHaveTextContent("Start"))
    expect(editor.querySelector("strong")).toHaveTextContent("Fett")
  })

  it("fügt ein Bild nur mit Beschreibung ein und setzt es ins Dokument (AC-14, AC-17)", async () => {
    m.hochladen.mockResolvedValue({ status: "erfolg", pfad: "u-1/0b3c7a8e-1111-4222-8333-944455556666.webp", adresse: "https://signiert/bild.webp" })
    render(<BeitragFormular />)
    await editorBereit()
    fireEvent.click(screen.getByRole("button", { name: "Bild einfügen" }))
    const dialog = await screen.findByRole("dialog", { name: "Bild einfügen" })
    expect(dialog).toHaveTextContent("Personen nur mit ihrem Einverständnis")
    fireEvent.change(within(dialog).getByLabelText("Bild"), { target: { files: [new File(["x"], "team.jpg", { type: "image/jpeg" })] } })
    fireEvent.click(within(dialog).getByRole("button", { name: "Einfügen" }))
    expect(within(dialog).getByRole("alert")).toHaveTextContent("Bitte beschreib kurz")
    expect(m.hochladen).not.toHaveBeenCalled()
    fireEvent.change(within(dialog).getByLabelText(/^Bildbeschreibung/), { target: { value: "Team beim Dreh" } })
    await act(async () => fireEvent.click(within(dialog).getByRole("button", { name: "Einfügen" })))
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    const bild = JSON.parse(inhaltFeld().value).content.find((b: { type: string }) => b.type === "image")
    expect(bild.attrs).toMatchObject({ pfad: "u-1/0b3c7a8e-1111-4222-8333-944455556666.webp", alt: "Team beim Dreh" })
  })

  it("bietet nach der Dateiwahl den Zuschnitt mit Formatwahl; unverändert geht das ganze Bild hoch (AC-18)", async () => {
    m.hochladen.mockReset().mockResolvedValue({ status: "erfolg", pfad: "u-1/0b3c7a8e-1111-4222-8333-944455556666.webp", adresse: "https://signiert/bild.webp" })
    render(<BeitragFormular />)
    await editorBereit()
    fireEvent.click(screen.getByRole("button", { name: "Bild einfügen" }))
    const dialog = await screen.findByRole("dialog", { name: "Bild einfügen" })
    fireEvent.change(within(dialog).getByLabelText("Bild"), { target: { files: [new File(["x"], "team.jpg", { type: "image/jpeg" })] } })
    const formate = within(dialog).getByRole("group", { name: "Format" })
    expect(within(formate).getAllByRole("button").map((b) => b.textContent)).toEqual(["Original", "16:9", "4:3", "1:1"])
    expect(within(formate).getByRole("button", { name: "Original" })).toHaveAttribute("aria-pressed", "true")
    expect(within(dialog).getByRole("slider", { name: "Zoom" })).toBeInTheDocument()
    fireEvent.change(within(dialog).getByLabelText(/^Bildbeschreibung/), { target: { value: "Team" } })
    await act(async () => fireEvent.click(within(dialog).getByRole("button", { name: "Einfügen" })))
    const daten = m.hochladen.mock.calls[0]![0] as FormData
    expect(daten.get("bild")).toBeInstanceOf(File)
    expect(daten.has("x")).toBe(false)
  })

  it("zeigt das gewählte Bild im Zuschnitt, auch wenn React Effekte doppelt ausführt (AC-18)", async () => {
    render(
      <React.StrictMode>
        <BeitragFormular />
      </React.StrictMode>
    )
    await editorBereit()
    fireEvent.click(screen.getByRole("button", { name: "Bild einfügen" }))
    const dialog = await screen.findByRole("dialog", { name: "Bild einfügen" })
    fireEvent.change(within(dialog).getByLabelText("Bild"), { target: { files: [new File(["x"], "team.jpg", { type: "image/jpeg" })] } })
    const bild = await waitFor(() => dialog.querySelector('img[src="blob:auswahl"]'))
    expect(bild).not.toBeNull()
    expect(URL.revokeObjectURL).not.toHaveBeenCalledWith("blob:auswahl")
  })

  it("lädt beim Abbrechen nach dem Zuschneiden nichts hoch (EC-8)", async () => {
    m.hochladen.mockReset()
    render(<BeitragFormular />)
    await editorBereit()
    fireEvent.click(screen.getByRole("button", { name: "Bild einfügen" }))
    const dialog = await screen.findByRole("dialog", { name: "Bild einfügen" })
    fireEvent.change(within(dialog).getByLabelText("Bild"), { target: { files: [new File(["x"], "team.jpg", { type: "image/jpeg" })] } })
    fireEvent.click(within(within(dialog).getByRole("group", { name: "Format" })).getByRole("button", { name: "1:1" }))
    fireEvent.change(within(dialog).getByLabelText(/^Bildbeschreibung/), { target: { value: "Team" } })
    fireEvent.click(within(dialog).getByRole("button", { name: "Abbrechen" }))
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    expect(m.hochladen).not.toHaveBeenCalled()
  })

  it("lehnt zu große oder falsche Dateien schon im Dialog ab (EC-6)", async () => {
    render(<BeitragFormular />)
    await editorBereit()
    fireEvent.click(screen.getByRole("button", { name: "Bild einfügen" }))
    const dialog = await screen.findByRole("dialog", { name: "Bild einfügen" })
    fireEvent.change(within(dialog).getByLabelText("Bild"), { target: { files: [new File(["x"], "cv.pdf", { type: "application/pdf" })] } })
    expect(within(dialog).getByRole("alert")).toHaveTextContent("JPG, PNG oder WebP")
    expect(within(dialog).queryByRole("group", { name: "Format" })).toBeNull()
    fireEvent.change(within(dialog).getByLabelText(/^Bildbeschreibung/), { target: { value: "Lebenslauf" } })
    fireEvent.click(within(dialog).getByRole("button", { name: "Einfügen" }))
    expect(within(dialog).getByRole("alert")).toHaveTextContent("JPG, PNG oder WebP")
    expect(m.hochladen).not.toHaveBeenCalled()
  })

  it("meldet Fehler vom Server am Feld und behält die Eingaben (AC-5, EC-5)", async () => {
    m.speichern.mockResolvedValue({ status: "fehler", meldung: "Bitte prüf die markierten Felder.", feldFehler: { text: "Schreib bitte mindestens 20 Zeichen." } })
    render(<BeitragFormular />)
    await editorBereit()
    fireEvent.change(screen.getByRole("textbox", { name: /^Titel/ }), { target: { value: "Mein Weg" } })
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Veröffentlichen" })))
    expect(await screen.findByText("Schreib bitte mindestens 20 Zeichen.")).toBeInTheDocument()
    expect(screen.getByRole("textbox", { name: /^Titel/ })).toHaveValue("Mein Weg")
  })

  it("behält bei einem Netzfehler den Beitrag und sagt, was los ist (BUG-3, EC-5)", async () => {
    m.speichern.mockRejectedValue(new TypeError("Failed to fetch"))
    render(<BeitragFormular />)
    await editorBereit()
    fireEvent.change(screen.getByRole("textbox", { name: /^Titel/ }), { target: { value: "Mein Weg" } })
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Veröffentlichen" })))
    expect(await screen.findByText(/Keine Verbindung – deine Eingaben sind noch da/)).toBeInTheDocument()
    expect(screen.getByRole("textbox", { name: /^Titel/ })).toHaveValue("Mein Weg")
  })

  it("schickt eine feste Client-ID mit, auch beim zweiten Versuch (EC-1)", async () => {
    m.speichern.mockResolvedValue({ status: "fehler", meldung: "Netz weg" })
    render(<BeitragFormular />)
    await editorBereit()
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Veröffentlichen" })))
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Veröffentlichen" })))
    await waitFor(() => expect(m.speichern).toHaveBeenCalledTimes(2))
    const ids = m.speichern.mock.calls.map((c) => (c[2] as FormData).get("clientId"))
    expect(ids[0]).toBeTruthy()
    expect(ids[0]).toBe(ids[1])
  })

  it("fragt beim Abbrechen nach Änderungen und verwirft dann neu hochgeladene Bilder (EC-7)", async () => {
    render(<BeitragFormular beitrag={{ id: "b-1", titel: "Mein Weg", thema: "karriere", text: "x".repeat(30), inhalt: null }} />)
    await editorBereit()
    fireEvent.click(screen.getByRole("button", { name: "Abbrechen" }))
    expect(m.push).toHaveBeenCalledWith("/dashboard/beitraege/b-1")
    m.push.mockReset()
    fireEvent.change(screen.getByRole("textbox", { name: /^Titel/ }), { target: { value: "Neuer Titel" } })
    fireEvent.click(screen.getByRole("button", { name: "Abbrechen" }))
    const frage = await screen.findByRole("alertdialog", { name: "Änderungen verwerfen?" })
    fireEvent.click(within(frage).getByRole("link", { name: "Verwerfen" }))
    expect(m.verwerfen).toHaveBeenCalled()
    expect(m.push).toHaveBeenCalledWith("/dashboard/beitraege/b-1")
  })
})
