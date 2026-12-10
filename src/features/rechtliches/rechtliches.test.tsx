import { render, screen, within } from "@testing-library/react"
import { Datenschutz } from "./datenschutz"
import { Impressum } from "./impressum"
import { Kontakt } from "./kontakt"
import { ANBIETER } from "./rechtliches.content"

vi.mock("@/components/site-header", () => ({ SiteHeader: () => null }))
vi.mock("@/components/site-footer", () => ({ SiteFooter: () => null }))

describe("Beispielseiten Impressum, Datenschutz, Kontakt (PROJ-1 AC-21 bis AC-23)", () => {
  it.each([
    ["Impressum", Impressum],
    ["Datenschutz", Datenschutz],
    ["Kontakt", Kontakt],
  ])("%s ist deutlich als Beispieltext gekennzeichnet und nutzt die zentrale E-Mail-Adresse", (titel, Seite) => {
    render(<Seite />)
    expect(screen.getByRole("heading", { level: 1, name: titel })).toBeInTheDocument()
    expect(screen.getByRole("note")).toHaveTextContent("Beispieltext – vor dem Livegang durch echte Angaben ersetzen und rechtlich prüfen lassen")
    expect(screen.getAllByRole("link", { name: ANBIETER.email })[0]).toHaveAttribute("href", `mailto:${ANBIETER.email}`)
  })

  it("Impressum nennt Anbieter, Anschrift und Verantwortlichen – als markierte Platzhalter", () => {
    const { container } = render(<Impressum />)
    expect(screen.getByRole("heading", { name: "Angaben gemäß § 5 DDG" })).toBeInTheDocument()
    expect(screen.getByRole("heading", { name: /Verantwortlich für den Inhalt/ })).toBeInTheDocument()
    const markiert = [...container.querySelectorAll("mark")].map((m) => m.textContent)
    expect(markiert).toEqual(expect.arrayContaining([ANBIETER.name, ANBIETER.strasse, ANBIETER.ort]))
    expect(container.textContent).toMatch(/kein offizielles Angebot der DHBW/)
  })

  it("Datenschutz deckt Verantwortlichen, Zwecke, Empfänger, Dauer, Rechte und Beschwerde ab (AC-22)", () => {
    render(<Datenschutz />)
    const titel = screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent)
    expect(titel).toEqual([
      "1. Verantwortlich",
      "2. Wenn du die Website besuchst",
      "3. Dein Konto",
      "4. Dein Profil",
      "5. Chats und Gruppen",
      "6. Beiträge",
      "7. Wer deine Daten außerdem verarbeitet",
      "8. Wie lange wir speichern",
      "9. Deine Rechte",
    ])
    const chats = screen.getByRole("heading", { name: "5. Chats und Gruppen" }).parentElement!
    expect(within(chats).getByText("nicht Ende-zu-Ende verschlüsselt")).toBeInTheDocument()
    expect(screen.getByText(/Supabase .* Frankfurt/)).toBeInTheDocument()
    expect(screen.getByText(/Cloudflare .* USA/)).toBeInTheDocument()
    expect(screen.getByRole("link", { name: "www.baden-wuerttemberg.datenschutz.de" })).toHaveAttribute("rel", "noopener noreferrer")
  })

  it("Kontakt sagt, wofür die Adresse da ist, und hat kein Formular (AC-23)", () => {
    const { container } = render(<Kontakt />)
    expect(screen.getByText(/Anfragen zu deinen Daten/)).toBeInTheDocument()
    expect(container.querySelector("form")).toBeNull()
  })
})
