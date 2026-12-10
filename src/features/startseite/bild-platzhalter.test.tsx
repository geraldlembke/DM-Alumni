import { render, screen } from "@testing-library/react"
import { BildPlatzhalter } from "./bild-platzhalter"

describe("BildPlatzhalter", () => {
  it("ist ein Bild mit Alt-Text und festem Seitenverhältnis", () => {
    render(<BildPlatzhalter alt="Gruppenfoto" verhaeltnis="16 / 9" />)
    const bild = screen.getByRole("img", { name: "Gruppenfoto" })
    expect(bild).toHaveStyle({ aspectRatio: "16 / 9" })
  })

  it("wird als dekoratives Bild vor Screenreadern verborgen", () => {
    const { container } = render(<BildPlatzhalter alt="Deko" dekorativ />)
    expect(screen.queryByRole("img")).toBeNull()
    expect(container.firstChild).toHaveAttribute("aria-hidden", "true")
  })
})
