import { fireEvent, render, screen } from "@testing-library/react"
import { ProfilAnsicht } from "./profil-ansicht"
import { ProfilKarte } from "./profil-karte"
import { sichtbareFelder, type Profil } from "./profil.rules"

const profil: Profil = {
  vorname: "Lea",
  nachname: "Weber",
  studiengang: "MMK",
  anfangsjahr: 2024,
  beruf: "Social Media Managerin",
  stadt: "Mannheim",
  kurzvorstellung: "<script>alert(1)</script> Hallo!",
  interessen: ["UX", "Film"],
  linkedin: "https://www.linkedin.com/in/lea",
  instagram: null,
  fotoPfad: null,
  stadtSichtbar: false,
  berufSichtbar: true,
  linkedinSichtbar: true,
  instagramSichtbar: true,
}

describe("ProfilAnsicht", () => {
  it("zeigt ohne Profil einen Leer-Hinweis zum Anlegen", () => {
    render(<ProfilAnsicht profil={null} fotoAdresse={null} />)
    expect(screen.getByRole("link", { name: "Profil anlegen" })).toHaveAttribute("href", "/profil/bearbeiten")
  })

  it("zeigt alle Felder und markiert, was nur das Mitglied sieht (AC-7)", () => {
    render(<ProfilAnsicht profil={profil} fotoAdresse={null} />)
    expect(screen.getByRole("heading", { name: "Lea Weber" })).toBeInTheDocument()
    expect(screen.getByText("Mannheim").parentElement).toHaveTextContent("nur für dich sichtbar")
    expect(screen.getByText("Social Media Managerin").parentElement).not.toHaveTextContent("nur für dich")
  })

  it("zeigt in der Vorschau nur, was andere sehen (AC-9)", () => {
    render(<ProfilAnsicht profil={profil} fotoAdresse={null} />)
    fireEvent.mouseDown(screen.getByRole("tab", { name: /Vorschau/ }), { button: 0 })
    const vorschau = screen.getByRole("tabpanel")
    expect(vorschau).not.toHaveTextContent("Mannheim")
    expect(vorschau).toHaveTextContent("Social Media Managerin")
  })

  it("führt vom Wohnort ins Verzeichnis, gefiltert auf diesen Ort (AC-35)", () => {
    render(<ProfilKarte profil={sichtbareFelder({ ...profil, stadt: "Bad Dürkheim", stadtSichtbar: true })} fotoAdresse={null} />)
    const link = screen.getByRole("link", { name: /Bad Dürkheim – Mitglieder dort anzeigen/ })
    expect(link).toHaveAttribute("href", "/dashboard/mitglieder?stadt=Bad%20D%C3%BCrkheim")
  })

  it("verlinkt den Wohnort nicht, wenn das ausgeschaltet ist (Vorschau im Formular, AC-35)", () => {
    render(<ProfilKarte profil={sichtbareFelder({ ...profil, stadtSichtbar: true })} fotoAdresse={null} wohnortVerlinken={false} />)
    expect(screen.queryByRole("link", { name: /Mitglieder dort anzeigen/ })).toBeNull()
  })

  it("sagt im eigenen Profil knapp, wenn die Karte den Ort nicht kennt (AC-36)", () => {
    const { rerender } = render(<ProfilAnsicht profil={{ ...profil, stadt: "Hintertupfingen", stadtSichtbar: true }} fotoAdresse={null} />)
    expect(screen.getByText("· Kleine Orte kennt die Karte noch nicht – gib die nächste größere Stadt an.")).toBeInTheDocument()
    rerender(<ProfilAnsicht profil={{ ...profil, stadt: "Mannheim", stadtSichtbar: true }} fotoAdresse={null} />)
    expect(screen.queryByText("· Kleine Orte kennt die Karte noch nicht – gib die nächste größere Stadt an.")).toBeNull()
  })

  it("zeigt den Karten-Hinweis anderen Mitgliedern nicht (AC-36)", () => {
    render(<ProfilKarte profil={sichtbareFelder({ ...profil, stadt: "Hintertupfingen", stadtSichtbar: true })} fotoAdresse={null} />)
    expect(screen.queryByText("· Kleine Orte kennt die Karte noch nicht – gib die nächste größere Stadt an.")).toBeNull()
  })

  it("stellt eingegebenes HTML als Text dar (AC-10)", () => {
    const { container } = render(<ProfilAnsicht profil={profil} fotoAdresse={null} />)
    expect(screen.getByText(/<script>alert\(1\)<\/script> Hallo!/)).toBeInTheDocument()
    expect(container.querySelector("script")).toBeNull()
  })

  it("zeigt ohne Foto die Initialen (EC-5)", () => {
    render(<ProfilAnsicht profil={profil} fotoAdresse={null} />)
    expect(screen.getByLabelText("Initialen von Lea Weber")).toHaveTextContent("LW")
  })
})
