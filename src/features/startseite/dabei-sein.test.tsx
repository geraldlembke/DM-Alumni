import { render, screen } from "@testing-library/react"
import { DabeiSein } from "./dabei-sein"

describe("DabeiSein", () => {
  it("führt zur Registrierung", () => {
    render(<DabeiSein />)
    expect(screen.getByRole("heading", { level: 2, name: "Dabei sein" })).toBeInTheDocument()
    expect(screen.getByRole("link", { name: "Registrieren" })).toHaveAttribute("href", "/registrieren")
  })

  it("zeigt nur Überschrift und Registrieren, ohne FAQ-Kachel und Zusatztexte", () => {
    const { container } = render(<DabeiSein />)
    expect(container.textContent).toBe("Dabei seinRegistrieren")
    expect(screen.getAllByRole("link")).toHaveLength(1)
  })

  it("enthält kein Formular, die Registrierung bleibt auf ihrer eigenen Seite", () => {
    const { container } = render(<DabeiSein />)
    expect(container.querySelector("form, input")).toBeNull()
  })
})
