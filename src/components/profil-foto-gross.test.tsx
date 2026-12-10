import { fireEvent, render, screen } from "@testing-library/react"
import { ProfilFotoGross } from "./profil-foto-gross"

describe("ProfilFotoGross", () => {
  it("öffnet das Foto per Klick groß und schließt per Esc (PROJ-4 AC-17)", async () => {
    render(<ProfilFotoGross fotoAdresse="https://signiert/lea.webp" initialen="LW" name="Lea Weber" />)
    fireEvent.click(screen.getByRole("button", { name: "Profilfoto von Lea Weber vergrößern" }))
    const dialog = await screen.findByRole("dialog", { name: "Lea Weber" })
    expect(screen.getByRole("img", { name: "Profilfoto von Lea Weber" })).toHaveAttribute("src", "https://signiert/lea.webp")
    expect(screen.getByRole("button", { name: "Schließen" })).toBeInTheDocument()
    fireEvent.keyDown(dialog, { key: "Escape" })
    expect(screen.queryByRole("dialog")).toBeNull()
  })

  it("ist ohne Foto nur ein Avatar mit Initialen, nichts zum Vergrößern", () => {
    render(<ProfilFotoGross fotoAdresse={null} initialen="LW" name="Lea Weber" />)
    expect(screen.queryByRole("button")).toBeNull()
    expect(screen.getByLabelText("Initialen von Lea Weber")).toHaveTextContent("LW")
  })
})
