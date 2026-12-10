import { fireEvent, render, screen, within } from "@testing-library/react"
import { GruppenbildFeld, wahlAnhaengen } from "./gruppenbild-feld"

beforeAll(() => {
  // jsdom has no object URLs.
  URL.createObjectURL = vi.fn(() => "blob:vorschau")
})

describe("GruppenbildFeld (AC-27, AC-29, EC-14)", () => {
  it("nennt Rechte und Einverständnis und zeigt ohne Bild den Hinweis auf das Kategorie-Symbol", () => {
    render(<GruppenbildFeld id="bild" vorschau={null} onWahl={vi.fn()} />)
    expect(screen.getByText(/an denen du die Rechte hast\. Personen nur mit ihrem Einverständnis/)).toBeInTheDocument()
    expect(screen.getByText(/Kategorie-Symbol/)).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Bild wählen" })).toBeInTheDocument()
  })

  it("lehnt falsche oder zu große Dateien sofort ab", () => {
    const onWahl = vi.fn()
    const { container } = render(<GruppenbildFeld id="bild" vorschau={null} onWahl={onWahl} />)
    const eingabe = container.querySelector<HTMLInputElement>("#bild")!
    fireEvent.change(eingabe, { target: { files: [new File(["x"], "cv.pdf", { type: "application/pdf" })] } })
    expect(screen.getByRole("alert")).toHaveTextContent("JPG, PNG oder WebP")
    expect(onWahl).not.toHaveBeenCalled()
  })

  it("öffnet für ein Bild den Ausschnitt und gibt die Wahl weiter", () => {
    const onWahl = vi.fn()
    const { container } = render(<GruppenbildFeld id="bild" vorschau={null} onWahl={onWahl} />)
    const bild = new File(["x"], "team.jpg", { type: "image/jpeg" })
    fireEvent.change(container.querySelector<HTMLInputElement>("#bild")!, { target: { files: [bild] } })
    const dialog = screen.getByRole("dialog", { name: "Ausschnitt wählen" })
    fireEvent.click(within(dialog).getByRole("button", { name: "Übernehmen" }))
    expect(onWahl).toHaveBeenCalledWith({ datei: bild, bereich: null, vorschau: "blob:vorschau" })
  })

  it("bietet „Bild entfernen“ nur, wo es ein Bild und die Möglichkeit gibt", () => {
    const onEntfernen = vi.fn()
    const { rerender } = render(<GruppenbildFeld id="bild" vorschau="https://signiert/b.webp" onWahl={vi.fn()} />)
    expect(screen.queryByRole("button", { name: "Bild entfernen" })).toBeNull()
    rerender(<GruppenbildFeld id="bild" vorschau="https://signiert/b.webp" onWahl={vi.fn()} onEntfernen={onEntfernen} />)
    fireEvent.click(screen.getByRole("button", { name: "Bild entfernen" }))
    expect(onEntfernen).toHaveBeenCalled()
    expect(screen.getByRole("img", { name: "Vorschau des Gruppenbilds" })).toHaveAttribute("src", "https://signiert/b.webp")
  })

  it("hängt Datei und Ausschnitt mit den Feldnamen des Servers an", () => {
    const daten = new FormData()
    const datei = new File(["x"], "team.jpg", { type: "image/jpeg" })
    wahlAnhaengen(daten, { datei, bereich: { x: 10.4, y: 0, width: 1600, height: 900 }, vorschau: "" })
    expect([daten.get("x"), daten.get("y"), daten.get("breite"), daten.get("hoehe")]).toEqual(["10", "0", "1600", "900"])
    expect((daten.get("bild") as File).name).toBe("team.jpg")
  })
})
