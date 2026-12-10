import { render, screen } from "@testing-library/react"
import { Meldung } from "./formular-teile"

describe("Meldung", () => {
  it("zeigt Erfolg und Info auf hellem Grund, nie auf einer schwarzen Fläche (Design-Guide)", () => {
    render(<Meldung art="erfolg">Profil angelegt.</Meldung>)
    const erfolg = screen.getByRole("status")
    expect(erfolg).toHaveTextContent("Profil angelegt.")
    expect(erfolg).not.toHaveClass("bg-foreground")
    expect(erfolg).toHaveClass("bg-muted")
  })
})
