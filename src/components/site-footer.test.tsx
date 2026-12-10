import { render, screen } from "@testing-library/react"
import { SiteFooter } from "./site-footer"

describe("SiteFooter", () => {
  it.each([
    ["Kontakt", "/kontakt"],
    ["Impressum", "/impressum"],
    ["Datenschutz", "/datenschutz"],
  ])("verlinkt %s", (name, href) => {
    render(<SiteFooter />)
    expect(screen.getByRole("link", { name })).toHaveAttribute("href", href)
  })

  it("zeigt kein FAQ mehr und das Copyright von digital.connect", () => {
    render(<SiteFooter />)
    expect(screen.queryByRole("link", { name: "FAQ" })).toBeNull()
    expect(screen.getByText("© 2026 digital.connect")).toBeInTheDocument()
  })

  it("ist ein footer-Landmark", () => {
    render(<SiteFooter />)
    expect(screen.getByRole("contentinfo")).toBeInTheDocument()
  })
})
