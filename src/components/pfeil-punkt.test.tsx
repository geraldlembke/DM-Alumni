import { render, screen } from "@testing-library/react"
import { Button } from "@/components/ui/button"
import { PfeilPunkt } from "./pfeil-punkt"

describe("PfeilPunkt", () => {
  it("ist für Screenreader ausgeblendet, der Button-Name bleibt nur der Text", () => {
    render(
      <Button>
        Profil anlegen <PfeilPunkt />
      </Button>
    )
    expect(screen.getByRole("button", { name: "Profil anlegen" })).toBeInTheDocument()
    expect(document.querySelector(".pfeil-punkt")).toHaveAttribute("aria-hidden", "true")
  })

  it("zeigt je nach Art einen Pfeil oder einen Punkt", () => {
    const { container } = render(
      <>
        <PfeilPunkt />
        <PfeilPunkt art="punkt" />
      </>
    )
    const [pfeil, punkt] = container.querySelectorAll(".pfeil-punkt")
    expect(pfeil.querySelector("svg")).not.toBeNull()
    expect(punkt.querySelector("svg")).toBeNull()
  })
})
