import { fireEvent, render, screen } from "@testing-library/react"
import { FehlerZustand, LadeZustand, LeerZustand, Seitenkopf } from "./seitenmuster"

describe("Seitenmuster (AC-9)", () => {
  it("Seitenkopf hat eine h1 und optional eine Hauptaktion", () => {
    render(<Seitenkopf titel="Mein Profil" untertitel="So sehen dich andere." aktion={<button>Bearbeiten</button>} />)
    expect(screen.getByRole("heading", { level: 1, name: "Mein Profil" })).toBeInTheDocument()
    expect(screen.getByText("So sehen dich andere.")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Bearbeiten" })).toBeInTheDocument()
  })

  it("LadeZustand ist für Screenreader als lädt gekennzeichnet", () => {
    render(<LadeZustand zeilen={2} />)
    const status = screen.getByRole("status", { name: "Wird geladen …" })
    expect(status).toHaveAttribute("aria-busy", "true")
    expect(status.children).toHaveLength(2)
  })

  it("LeerZustand erklärt und bietet den nächsten Schritt", () => {
    render(<LeerZustand text="Noch keine Beiträge." aktion={{ label: "Ersten Beitrag schreiben", href: "/dashboard/beitraege/neu" }} />)
    expect(screen.getByText("Noch keine Beiträge.")).toBeInTheDocument()
    expect(screen.getByRole("link", { name: "Ersten Beitrag schreiben" })).toHaveAttribute("href", "/dashboard/beitraege/neu")
  })

  it("FehlerZustand meldet einfach und lässt es erneut versuchen", () => {
    const erneut = vi.fn()
    render(<FehlerZustand onErneut={erneut} />)
    expect(screen.getByRole("alert")).toHaveTextContent("Das hat gerade nicht geklappt")
    fireEvent.click(screen.getByRole("button", { name: "Erneut versuchen" }))
    expect(erneut).toHaveBeenCalled()
  })
})
