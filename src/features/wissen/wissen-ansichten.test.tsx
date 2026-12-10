import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { BeitragAnsicht } from "./beitrag-ansicht"
import { BeitragsListe } from "./beitrags-liste"
import { FormatierterText } from "./formatierter-text"
import type { Beitrag } from "./wissen.data"
import { wissenFilter } from "./wissen.schema"

const m = vi.hoisted(() => ({ replace: vi.fn(), loeschen: vi.fn(), oeffnen: vi.fn() }))
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: m.replace, push: vi.fn() }), usePathname: () => "/dashboard/beitraege" }))
vi.mock("./wissen.actions", () => ({ beitragLoeschen: m.loeschen }))
vi.mock("@/features/chats/chats.actions", () => ({ einzelchatOeffnen: m.oeffnen }))

const lisa = { id: "u-2", vorname: "Lisa", nachname: "Müller", studiengang: "MMK" as const, anfangsjahr: 2021, stadt: null, beruf: "Social Media", kurzvorstellung: null, interessen: [], linkedin: null, instagram: null, fotoAdresse: null }
const beitrag = (id: string, werte: Partial<Beitrag> = {}): Beitrag => ({
  id,
  titel: `Beitrag ${id}`,
  thema: "karriere",
  text: "## Start\nMein **erster** Job.",
  erstelltAm: "2026-11-04T10:00:00Z",
  bearbeitetAm: null,
  autorId: "u-2",
  inhalt: null,
  titelbild: null,
  autor: lisa,
  ...werte,
})

beforeEach(() => Object.values(m).forEach((f) => f.mockReset()))

describe("FormatierterText", () => {
  it("zeigt Überschrift, Fett, Listen und Links – HTML bleibt Text (AC-12, EC-2)", () => {
    const { container } = render(<FormatierterText text={"## Tipps\n**Wichtig:** <b>nix</b>\n\n- Eins\n- Zwei\n\n[DHBW](https://dhbw.de)"} />)
    expect(screen.getByRole("heading", { level: 2, name: "Tipps" })).toBeInTheDocument()
    expect(container.querySelector("strong")).toHaveTextContent("Wichtig:")
    expect(screen.getByText(/<b>nix<\/b>/)).toBeInTheDocument()
    expect(container.querySelector("b")).toBeNull()
    expect(screen.getAllByRole("listitem")).toHaveLength(2)
    expect(screen.getByRole("link", { name: "DHBW" })).toHaveAttribute("rel", expect.stringContaining("noopener"))
  })
})

describe("BeitragsListe", () => {
  it("zeigt Titel, Kurztext, Autor:in, Thema und Datum (AC-1)", () => {
    render(<BeitragsListe beitraege={[beitrag("1", { autor: null })]} filter={wissenFilter.parse({})} />)
    const karte = within(screen.getByRole("list", { name: "Beiträge" })).getByRole("article")
    expect(within(karte).getByRole("link", { name: "Beitrag 1" })).toHaveAttribute("href", "/dashboard/beitraege/1")
    expect(karte).toHaveTextContent("Karriere")
    expect(karte).toHaveTextContent("Start Mein erster Job.")
    expect(karte).toHaveTextContent("Ehemaliges Mitglied")
    expect(karte).toHaveTextContent("4. Nov. 2026")
  })

  it("filtert nach Thema über die Adresse und zeigt „Filter zurücksetzen“ ohne Treffer (AC-2)", () => {
    render(<BeitragsListe beitraege={[beitrag("1")]} filter={wissenFilter.parse({ thema: "sonstiges" })} />)
    expect(screen.getByText("Kein Beitrag passt zu deiner Suche.")).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Tipps" }))
    expect(m.replace).toHaveBeenCalledWith("/dashboard/beitraege?thema=tipps", { scroll: false })
  })

  it("lädt ohne Beiträge zum ersten Beitrag ein (EC-3)", () => {
    render(<BeitragsListe beitraege={[]} filter={wissenFilter.parse({})} />)
    expect(screen.getByRole("link", { name: "Beitrag schreiben" })).toHaveAttribute("href", "/dashboard/beitraege/neu")
  })
})

describe("BeitragAnsicht mit Editor-Dokument (AC-12, AC-14)", () => {
  it("zeigt Überschrift, Fett, Liste und Bild mit Beschreibung", () => {
    const inhalt = {
      type: "doc" as const,
      content: [
        { type: "heading" as const, attrs: { level: 2 as const }, content: [{ type: "text" as const, text: "Mein Weg" }] },
        { type: "paragraph" as const, content: [{ type: "text" as const, text: "wichtig", marks: [{ type: "bold" as const }] }] },
        { type: "image" as const, attrs: { pfad: "u-2/x.webp", alt: "Team beim Dreh", src: "https://signiert/x.webp" } },
        { type: "bulletList" as const, content: [{ type: "listItem" as const, content: [{ type: "paragraph" as const, content: [{ type: "text" as const, text: "Punkt" }] }] }] },
      ],
    }
    const { container } = render(<BeitragAnsicht beitrag={beitrag("1", { inhalt })} ichId="u-9" />)
    expect(screen.getByRole("heading", { level: 2, name: "Mein Weg" })).toBeInTheDocument()
    expect(container.querySelector("strong")).toHaveTextContent("wichtig")
    expect(screen.getByRole("img", { name: "Team beim Dreh" })).toHaveAttribute("src", "https://signiert/x.webp")
    expect(screen.getByText("Punkt").closest("ul")).not.toBeNull()
  })

  it("zeigt das erste Bild als Titelbild auf der Karte (AC-15)", () => {
    const { container } = render(<BeitragsListe beitraege={[beitrag("1", { titelbild: "https://signiert/titel.webp" })]} filter={wissenFilter.parse({})} />)
    expect(container.querySelector('img[src="https://signiert/titel.webp"]')).not.toBeNull()
  })
})

describe("BeitragAnsicht", () => {
  it("zeigt den vollen Text mit Autor:in und Datum, ohne Bearbeiten für andere (AC-3, AC-7)", () => {
    render(<BeitragAnsicht beitrag={beitrag("1")} ichId="u-9" />)
    expect(screen.getByRole("heading", { level: 1, name: "Beitrag 1" })).toBeInTheDocument()
    expect(screen.getByRole("heading", { level: 2, name: "Start" })).toBeInTheDocument()
    expect(screen.queryByRole("link", { name: "Bearbeiten" })).toBeNull()
    expect(screen.queryByRole("button", { name: "Löschen" })).toBeNull()
  })

  it("öffnet das Profil der Autorin mit „Nachricht schreiben“ (AC-13)", async () => {
    render(<BeitragAnsicht beitrag={beitrag("1")} ichId="u-9" />)
    fireEvent.click(screen.getByRole("button", { name: /Lisa Müller/ }))
    const dialog = await screen.findByRole("dialog", { name: "Profil von Lisa Müller" })
    expect(within(dialog).getByRole("button", { name: "Nachricht schreiben" })).toBeInTheDocument()
  })

  it("lässt die Autorin bearbeiten und nach Rückfrage löschen (AC-6)", async () => {
    m.loeschen.mockResolvedValue(undefined)
    render(<BeitragAnsicht beitrag={beitrag("1")} ichId="u-2" />)
    expect(screen.getByRole("link", { name: "Bearbeiten" })).toHaveAttribute("href", "/dashboard/beitraege/1/bearbeiten")
    expect(screen.getByRole("link", { name: "Zurück zu den Beiträgen" })).toHaveAttribute("href", "/dashboard/beitraege")
    fireEvent.click(screen.getByRole("button", { name: "Löschen" }))
    const frage = await screen.findByRole("alertdialog", { name: "Beitrag wirklich löschen?" })
    expect(m.loeschen).not.toHaveBeenCalled()
    await act(async () => fireEvent.click(within(frage).getByRole("button", { name: "Löschen" })))
    await waitFor(() => expect(m.loeschen).toHaveBeenCalledWith("1"))
  })
})
