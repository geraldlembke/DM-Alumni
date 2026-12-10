import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { GruppenMitglieder } from "./gruppen-mitglieder"

const m = vi.hoisted(() => ({ refresh: vi.fn(), verwalter: vi.fn() }))
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: m.refresh }) }))
vi.mock("./chats.actions", () => ({ zumVerwalterMachen: m.verwalter, einzelchatOeffnen: vi.fn() }))
vi.mock("@/features/mitglieder/mitglieder.actions", () => ({ mitgliedProfilLaden: vi.fn() }))

const teilnehmer = [
  { id: "u-3", name: "Tom Kurz", fotoAdresse: null, verwalter: true },
  { id: "u-1", name: "Lea Weber", fotoAdresse: null, verwalter: false },
  { id: "u-2", name: "Lisa Müller", fotoAdresse: null, verwalter: false },
]

function zeigen(ichBinVerwalter: boolean) {
  render(<GruppenMitglieder chatId="g1" teilnehmer={teilnehmer} ichId="u-1" ichBinVerwalter={ichBinVerwalter} offen onOffen={vi.fn()} />)
  return within(screen.getByRole("dialog", { name: "Mitglieder (3)" }))
}

beforeEach(() => {
  Object.values(m).forEach((f) => f.mockReset())
  m.verwalter.mockResolvedValue({ status: "erfolg" })
})

describe("GruppenMitglieder (AC-25, AC-22, AC-31)", () => {
  it("listet alle in der gegebenen Reihenfolge, Verwalter gekennzeichnet, Namen öffnen das Profil", () => {
    const liste = zeigen(false)
    const eintraege = liste.getAllByRole("listitem")
    expect(eintraege.map((e) => e.textContent)).toEqual([expect.stringContaining("Tom Kurz"), expect.stringContaining("Lea Weber"), expect.stringContaining("Lisa Müller")])
    expect(within(eintraege[0]!).getByText("Verwalter")).toBeInTheDocument()
    expect(within(eintraege[1]!).getByText("(du)")).toBeInTheDocument()
    expect(liste.getByRole("button", { name: /Lisa Müller/ })).toHaveAttribute("title", "Profil von Lisa Müller ansehen")
    expect(liste.queryByRole("button", { name: /Zum Verwalter machen/ })).toBeNull()
  })

  it("lässt Verwalter andere zu Verwaltern machen und meldet Fehler", async () => {
    const liste = zeigen(true)
    expect(liste.queryByRole("button", { name: "Zum Verwalter machen (Tom Kurz)" })).toBeNull()
    await act(async () => fireEvent.click(liste.getByRole("button", { name: "Zum Verwalter machen (Lisa Müller)" })))
    await waitFor(() => expect(m.verwalter).toHaveBeenCalledWith("g1", "u-2"))
    m.verwalter.mockResolvedValue({ status: "fehler", meldung: "Das geht hier leider nicht." })
    await act(async () => fireEvent.click(liste.getByRole("button", { name: "Zum Verwalter machen (Lisa Müller)" })))
    expect(await liste.findByRole("alert")).toHaveTextContent("Das geht hier leider nicht.")
  })

  it("meldet einen Verbindungsfehler statt abzustürzen (PROJ-2 BUG-9, Fehlerklasse)", async () => {
    m.verwalter.mockRejectedValue(new TypeError("Failed to fetch"))
    const dialog = zeigen(true)
    await act(async () => fireEvent.click(dialog.getByRole("button", { name: "Zum Verwalter machen (Lisa Müller)" })))
    expect(await dialog.findByText(/Keine Verbindung/)).toBeInTheDocument()
  })

  it("bietet bei jeder anderen Person „Melden“ an, bei sich selbst nicht (AC-11, BUG-3)", () => {
    const onMelden = vi.fn()
    render(<GruppenMitglieder chatId="g1" teilnehmer={teilnehmer} ichId="u-1" ichBinVerwalter={false} offen onOffen={vi.fn()} onMelden={onMelden} />)
    const liste = within(screen.getByRole("dialog", { name: "Mitglieder (3)" }))
    expect(liste.getByRole("button", { name: "Tom Kurz melden" })).toBeInTheDocument()
    expect(liste.queryByRole("button", { name: "Lea Weber melden" })).toBeNull()
    fireEvent.click(liste.getByRole("button", { name: "Lisa Müller melden" }))
    expect(onMelden).toHaveBeenCalledWith({ id: "u-2", name: "Lisa Müller", fotoAdresse: null, verwalter: false })
  })
})
