import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { GruppenVerwaltung } from "./gruppen-verwaltung"

const m = vi.hoisted(() => ({ refresh: vi.fn(), beantworten: vi.fn(), bearbeiten: vi.fn(), bildSpeichern: vi.fn(), bildEntfernen: vi.fn(), loeschen: vi.fn() }))
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: m.refresh }) }))
vi.mock("./chats.actions", () => ({
  anfrageBeantworten: m.beantworten,
  gruppeBearbeiten: m.bearbeiten,
  gruppenbildSpeichern: m.bildSpeichern,
  gruppenbildEntfernen: m.bildEntfernen,
  gruppeLoeschen: m.loeschen,
  einzelchatOeffnen: vi.fn(),
}))
vi.mock("@/features/mitglieder/mitglieder.actions", () => ({ mitgliedProfilLaden: vi.fn() }))

const verwaltung = { anfragen: [{ id: "u-3", name: "Lukas Brandt", fotoAdresse: null }] }
const gruppe = { name: "Freelance Talk", beschreibung: null, kategorie: "karriere" as const, bildAdresse: "https://signiert/alt.webp" }

async function oeffnen() {
  render(<GruppenVerwaltung chatId="g1" gruppe={gruppe} verwaltung={verwaltung} ichId="u-1" />)
  fireEvent.click(screen.getByRole("button", { name: /Gruppe verwalten/ }))
  return within(await screen.findByRole("dialog", { name: "Gruppe verwalten" }))
}

beforeAll(() => {
  URL.createObjectURL = vi.fn(() => "blob:neu")
})

beforeEach(() => {
  Object.values(m).forEach((f) => f.mockReset())
  m.beantworten.mockResolvedValue({ status: "erfolg" })
})

describe("GruppenVerwaltung", () => {
  it("zeigt die Zahl offener Anfragen schon am Knopf", () => {
    render(<GruppenVerwaltung chatId="g1" gruppe={gruppe} verwaltung={verwaltung} ichId="u-1" />)
    expect(screen.getByRole("button", { name: /1 offene Anfragen/ })).toBeInTheDocument()
  })

  it("nimmt Anfragen an oder lehnt sie ab; der Name öffnet das Profil (AC-20, AC-31, EC-11)", async () => {
    const sheet = await oeffnen()
    expect(sheet.getByRole("button", { name: "Lukas Brandt" })).toHaveAttribute("title", "Profil von Lukas Brandt ansehen")
    await act(async () => fireEvent.click(sheet.getByRole("button", { name: "Annehmen (Lukas Brandt)" })))
    await waitFor(() => expect(m.beantworten).toHaveBeenCalledWith("g1", "u-3", true))
    await act(async () => fireEvent.click(sheet.getByRole("button", { name: "Ablehnen (Lukas Brandt)" })))
    await waitFor(() => expect(m.beantworten).toHaveBeenCalledWith("g1", "u-3", false))
    expect(m.refresh).toHaveBeenCalled()
  })

  it("zeigt eine Meldung, wenn die Datenbank ablehnt", async () => {
    m.beantworten.mockResolvedValue({ status: "fehler", meldung: "Das geht hier leider nicht." })
    const sheet = await oeffnen()
    await act(async () => fireEvent.click(sheet.getByRole("button", { name: "Annehmen (Lukas Brandt)" })))
    expect(await sheet.findByText("Das geht hier leider nicht.")).toBeInTheDocument()
  })

  it("speichert ein neues Gruppenbild sofort und behält bei Fehlern das alte (AC-27, EC-14)", async () => {
    m.bildSpeichern.mockResolvedValue({ status: "fehler", feldFehler: { bild: "Bitte nimm ein Bild im Format JPG, PNG oder WebP." } })
    const sheet = await oeffnen()
    fireEvent.change(document.querySelector<HTMLInputElement>("#gruppenbild")!, { target: { files: [new File(["x"], "team.jpg", { type: "image/jpeg" })] } })
    await act(async () => fireEvent.click(within(await screen.findByRole("dialog", { name: "Ausschnitt wählen" })).getByRole("button", { name: "Übernehmen" })))
    await waitFor(() => expect(m.bildSpeichern).toHaveBeenCalled())
    const [chatId, , daten] = m.bildSpeichern.mock.calls[0]!
    expect(chatId).toBe("g1")
    expect((daten as FormData).get("bild")).toBeInstanceOf(File)
    expect(await sheet.findByText(/JPG, PNG oder WebP\./)).toBeInTheDocument()
    expect(sheet.getByRole("img", { name: "Vorschau des Gruppenbilds" })).toHaveAttribute("src", "https://signiert/alt.webp")
  })

  it("entfernt das Gruppenbild", async () => {
    m.bildEntfernen.mockResolvedValue({ status: "erfolg", meldung: "Gruppenbild entfernt." })
    const sheet = await oeffnen()
    await act(async () => fireEvent.click(sheet.getByRole("button", { name: "Bild entfernen" })))
    expect(m.bildEntfernen).toHaveBeenCalledWith("g1")
    expect(await sheet.findByText("Gruppenbild entfernt.")).toBeInTheDocument()
  })

  it("behält geänderte Angaben nach einem Fehler vom Server (BUG-5)", async () => {
    m.bearbeiten.mockResolvedValue({ status: "fehler", feldFehler: { name: "Diesen Namen gibt es schon." } })
    const sheet = await oeffnen()
    fireEvent.change(sheet.getByLabelText(/^Gruppenname/), { target: { value: "Freelance Treff" } })
    fireEvent.change(sheet.getByLabelText(/^Beschreibung/), { target: { value: "Neu beschrieben." } })
    fireEvent.change(sheet.getByLabelText(/^Kategorie/), { target: { value: "interessen" } })
    await act(async () => fireEvent.click(sheet.getByRole("button", { name: "Speichern" })))
    await waitFor(() => expect(m.bearbeiten).toHaveBeenCalled())
    expect(await sheet.findByText("Diesen Namen gibt es schon.")).toBeInTheDocument()
    expect(sheet.getByLabelText(/^Gruppenname/)).toHaveValue("Freelance Treff")
    expect(sheet.getByLabelText(/^Beschreibung/)).toHaveValue("Neu beschrieben.")
    expect(sheet.getByLabelText(/^Kategorie/)).toHaveValue("interessen")
    expect(sheet.getByLabelText(/^Gruppenname/)).toHaveAttribute("minlength", "3")
  })

  it("lässt Angaben bearbeiten und bietet das Löschen an (AC-22, AC-26)", async () => {
    const sheet = await oeffnen()
    expect(sheet.getByLabelText(/^Gruppenname/)).toHaveValue("Freelance Talk")
    expect(sheet.getByLabelText(/^Kategorie/)).toHaveValue("karriere")
    expect(sheet.getByRole("button", { name: "Gruppe löschen" })).toBeInTheDocument()
    expect(sheet.queryByRole("button", { name: /Zum Verwalter machen/ })).toBeNull()
  })
})
