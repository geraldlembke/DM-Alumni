import { render, screen } from "@testing-library/react"
import { ProfilLink } from "./profil-link"

const pfad = vi.hoisted(() => ({ wert: "/dashboard" }))
vi.mock("next/navigation", () => ({ usePathname: () => pfad.wert }))

describe("ProfilLink", () => {
  it("führt mit einem Klick direkt zu Mein Profil, ohne Menü (AC-2)", () => {
    render(<ProfilLink email="lea@web.de" initialen="LW" fotoAdresse={null} />)
    const link = screen.getByRole("link", { name: "Mein Profil" })
    expect(link).toHaveAttribute("href", "/profil")
    expect(link).toHaveTextContent("LW")
    expect(screen.queryByRole("button")).toBeNull()
    expect(screen.queryByRole("menu")).toBeNull()
  })

  it("ist auf der Profilseite als aktuelle Seite markiert (AC-3)", () => {
    pfad.wert = "/profil"
    render(<ProfilLink email="lea@web.de" initialen="LW" fotoAdresse={null} />)
    expect(screen.getByRole("link", { name: "Mein Profil" })).toHaveAttribute("aria-current", "page")
  })
})
