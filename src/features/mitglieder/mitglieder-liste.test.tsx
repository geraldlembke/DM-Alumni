import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { MitgliederListe } from "./mitglieder-liste"
import type { Mitglied } from "./mitglieder.rules"

const m = vi.hoisted(() => ({ oeffnen: vi.fn() }))
vi.mock("@/features/chats/chats.actions", () => ({ einzelchatOeffnen: m.oeffnen }))

function mitglied(i: number, werte: Partial<Mitglied> = {}): Mitglied {
  return {
    id: `u-${i}`,
    vorname: `Vor${i}`,
    nachname: `Nach${i}`,
    studiengang: "MMK",
    anfangsjahr: 2023,
    stadt: null,
    beruf: null,
    kurzvorstellung: null,
    interessen: [],
    linkedin: null,
    instagram: null,
    fotoAdresse: null,
    ...werte,
  }
}

beforeEach(() => m.oeffnen.mockReset())

describe("MitgliederListe", () => {
  it("zeigt Name, Studiengang, Jahrgang und freigegebene Stadt (AC-1)", () => {
    render(<MitgliederListe mitglieder={[mitglied(1, { vorname: "Lisa", nachname: "Müller", stadt: "Mannheim" }), mitglied(2)]} ichId="u-9" />)
    const eintraege = within(screen.getByRole("list", { name: "Mitglieder" })).getAllByRole("button")
    expect(eintraege[0]).toHaveTextContent("Lisa Müller")
    expect(eintraege[0]).toHaveTextContent("MMK · Jahrgang 2023")
    expect(eintraege[0]).toHaveTextContent("Mannheim")
    expect(eintraege[1]).not.toHaveTextContent("Mannheim")
  })

  it("zeigt 20 und weitere auf Knopfdruck (AC-9)", () => {
    render(<MitgliederListe mitglieder={Array.from({ length: 45 }, (_, i) => mitglied(i))} ichId="u-99" />)
    expect(within(screen.getByRole("list", { name: "Mitglieder" })).getAllByRole("button")).toHaveLength(20)
    fireEvent.click(screen.getByRole("button", { name: "Weitere anzeigen (25 übrig)" }))
    expect(within(screen.getByRole("list", { name: "Mitglieder" })).getAllByRole("button")).toHaveLength(40)
  })

  it("öffnet das Profil mit „Nachricht schreiben“ (AC-6, AC-7)", async () => {
    render(<MitgliederListe mitglieder={[mitglied(1, { vorname: "Lisa", nachname: "Müller", kurzvorstellung: "Social Media" })]} ichId="u-9" />)
    fireEvent.click(screen.getByRole("button", { name: /Lisa Müller/ }))
    const dialog = await screen.findByRole("dialog", { name: "Profil von Lisa Müller" })
    expect(dialog).toHaveTextContent("Social Media")
    await act(async () => fireEvent.click(within(dialog).getByRole("button", { name: "Nachricht schreiben" })))
    await waitFor(() => expect(m.oeffnen).toHaveBeenCalledWith("u-1"))
  })

  it("bietet beim eigenen Profil keinen „Nachricht schreiben“-Knopf (EC-3)", async () => {
    render(<MitgliederListe mitglieder={[mitglied(1, { vorname: "Lea", nachname: "Weber" })]} ichId="u-1" />)
    expect(screen.getByRole("button", { name: /Lea Weber \(du\)/ })).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: /Lea Weber/ }))
    const dialog = await screen.findByRole("dialog")
    expect(within(dialog).queryByRole("button", { name: "Nachricht schreiben" })).toBeNull()
  })
})
