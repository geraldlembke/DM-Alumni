import { fireEvent, render, screen } from "@testing-library/react"
import { Faq } from "./faq"

describe("Faq", () => {
  it("klappt eine Antwort per Klick auf und wieder zu", () => {
    render(<Faq />)
    const frage = screen.getByRole("button", { name: "Ist die Plattform kostenlos?" })
    expect(frage).toHaveAttribute("aria-expanded", "false")
    fireEvent.click(frage)
    expect(frage).toHaveAttribute("aria-expanded", "true")
    expect(screen.getByText("Ja, sie ist vollständig kostenlos.")).toBeVisible()
    fireEvent.click(frage)
    expect(frage).toHaveAttribute("aria-expanded", "false")
  })

  it("erklärt die Anmeldung mit E-Mail, Passwort und Bestätigungslink", () => {
    render(<Faq />)
    fireEvent.click(screen.getByRole("button", { name: "Wie melde ich mich an?" }))
    expect(screen.getByText(/E-Mail-Adresse ein und erstellst ein Passwort.*Bestätigungslink/)).toBeVisible()
  })

  it("hat den Anker faq für den Footer-Link", () => {
    const { container } = render(<Faq />)
    expect(container.querySelector("#faq")).not.toBeNull()
  })
})
