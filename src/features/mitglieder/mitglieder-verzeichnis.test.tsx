import { fireEvent, render, screen, within } from "@testing-library/react"
import { verzeichnisFilter } from "./mitglieder.schema"
import type { Mitglied } from "./mitglieder.rules"
import { MitgliederVerzeichnis } from "./mitglieder-verzeichnis"

const m = vi.hoisted(() => ({ replace: vi.fn() }))
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: m.replace, refresh: vi.fn() }), usePathname: () => "/dashboard/mitglieder" }))
vi.mock("@/features/chats/chats.actions", () => ({ einzelchatOeffnen: vi.fn() }))

function mitglied(id: string, werte: Partial<Mitglied>): Mitglied {
  return { id, vorname: "Vor", nachname: id, studiengang: "MMK", anfangsjahr: 2023, stadt: null, beruf: null, kurzvorstellung: null, interessen: [], linkedin: null, instagram: null, fotoAdresse: null, ...werte }
}

const alle = [
  mitglied("a", { vorname: "Lisa", nachname: "Müller", stadt: "Mannheim" }),
  mitglied("b", { vorname: "Jonas", nachname: "Weber", stadt: "Mannheim", studiengang: "MPG", anfangsjahr: 2022 }),
  mitglied("c", { vorname: "Sophie", nachname: "Reinhardt", stadt: "Berlin" }),
  mitglied("e", { vorname: "Max", nachname: "Fischer", stadt: "Heidelberg" }),
  mitglied("d", { vorname: "Anna", nachname: "Schmidt" }),
]

function zeige(filter: Record<string, string> = {}) {
  render(<MitgliederVerzeichnis mitglieder={alle} ichId="z" filter={verzeichnisFilter.parse(filter)} />)
}

const namenInListe = () => within(screen.getByRole("list", { name: "Mitglieder" })).getAllByRole("button").map((b) => b.textContent)

beforeEach(() => m.replace.mockReset())

describe("MitgliederVerzeichnis", () => {
  it("zeigt Liste und Karte aus denselben Daten (AC-1, AC-5)", () => {
    zeige()
    expect(namenInListe()).toHaveLength(5)
    expect(screen.getByRole("button", { name: "Mannheim und Umgebung, 3 Mitglieder" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Berlin, 1 Mitglied" })).toBeInTheDocument()
    expect(screen.getByText("Nicht auf der Karte: 1 ohne Wohnort.")).toBeInTheDocument()
  })

  it("filtert Liste und Karte sofort beim Tippen (AC-2, AC-3)", () => {
    zeige()
    fireEvent.change(screen.getByRole("searchbox", { name: "Nach Namen suchen" }), { target: { value: "lisa" } })
    expect(namenInListe()).toEqual([expect.stringContaining("Lisa Müller")])
    expect(screen.getByRole("button", { name: "Mannheim, 1 Mitglied" })).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: /Berlin/ })).toBeNull()
  })

  it("schreibt Filter in die Adresse (AC-3)", () => {
    zeige()
    fireEvent.change(screen.getByRole("combobox", { name: "Studiengang" }), { target: { value: "MPG" } })
    expect(m.replace).toHaveBeenCalledWith("/dashboard/mitglieder?studiengang=MPG", { scroll: false })
  })

  it("zeigt nach Klick auf einen Kreis nur die Leute dieses Ballungsraums, mit entfernbarem Filter (AC-13)", () => {
    zeige({ region: "Mannheim" })
    expect(namenInListe()).toHaveLength(3)
    expect(namenInListe().join()).toContain("Max Fischer")
    // The other areas stay on the map, so another can be chosen.
    expect(screen.getByRole("button", { name: "Berlin, 1 Mitglied" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Mannheim und Umgebung, 3 Mitglieder" })).toHaveAttribute("aria-pressed", "true")
    fireEvent.click(screen.getByRole("button", { name: "Filter Karte: Mannheim und Umgebung entfernen" }))
    expect(m.replace).toHaveBeenCalledWith("/dashboard/mitglieder", { scroll: false })
    fireEvent.click(screen.getByRole("button", { name: "Berlin, 1 Mitglied" }))
    expect(m.replace).toHaveBeenLastCalledWith("/dashboard/mitglieder?region=Berlin", { scroll: false })
  })

  it("zeigt ohne Treffer einen Leer-Hinweis mit „Filter zurücksetzen“ (AC-4)", () => {
    zeige({ studiengang: "MPG", jahrgang: "2024" })
    expect(screen.getByText("Niemand passt zu deiner Suche.")).toBeInTheDocument()
    fireEvent.click(screen.getAllByRole("button", { name: "Filter zurücksetzen" })[1]!)
    expect(m.replace).toHaveBeenCalledWith("/dashboard/mitglieder", { scroll: false })
  })

  it("zeigt einen Wohnort aus der Adresse, den niemand sichtbar hat, in der Auswahl an (BUG-12)", () => {
    zeige({ stadt: "Kleinkleckersdorf" })
    const wohnort = screen.getByRole("combobox", { name: "Wohnort" }) as HTMLSelectElement
    expect(wohnort.value).toBe("Kleinkleckersdorf")
    expect(within(wohnort).getByRole("option", { selected: true })).toHaveTextContent("Kleinkleckersdorf")
    expect(screen.getByText("Niemand passt zu deiner Suche.")).toBeInTheDocument()
    // Choosing "Alle" removes it.
    fireEvent.change(wohnort, { target: { value: "" } })
    expect(m.replace).toHaveBeenCalledWith("/dashboard/mitglieder", { scroll: false })
  })

  it("zeigt auch einen Jahrgang aus der Adresse, den niemand hat, in der Auswahl an (BUG-12)", () => {
    zeige({ jahrgang: "1999" })
    expect((screen.getByRole("combobox", { name: "Jahrgang" }) as HTMLSelectElement).value).toBe("1999")
  })
})
