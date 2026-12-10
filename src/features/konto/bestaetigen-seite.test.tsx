import { act, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { BestaetigenSeite } from "./bestaetigen-seite"
import { MELDUNGEN } from "./konto.rules"

const m = vi.hoisted(() => ({ adresseBestaetigen: vi.fn(), erneut: vi.fn() }))
vi.mock("./konto.actions", () => ({ adresseBestaetigen: m.adresseBestaetigen, bestaetigungErneutSenden: m.erneut }))
vi.mock("./turnstile-feld", () => ({ TurnstileFeld: () => null }))

describe("BestaetigenSeite", () => {
  beforeEach(() => m.adresseBestaetigen.mockReset())

  it("bestätigt erst beim Klick auf den Button, nicht beim Öffnen des Links (AC-2)", async () => {
    m.adresseBestaetigen.mockResolvedValue({ status: "leer" })
    const { container } = render(<BestaetigenSeite tokenHash="abc" />)
    expect(m.adresseBestaetigen).not.toHaveBeenCalled()
    expect(container.querySelector("form")).toHaveAttribute("method", "POST")
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "E-Mail bestätigen" })))
    await waitFor(() => expect(m.adresseBestaetigen).toHaveBeenCalled())
    expect((m.adresseBestaetigen.mock.calls[0][1] as FormData).get("tokenHash")).toBe("abc")
  })

  it("zeigt bei abgelaufenem oder benutztem Link die Meldung und ein Formular für einen neuen (AC-4, EC-1)", async () => {
    m.adresseBestaetigen.mockResolvedValue({ status: "fehler", meldung: MELDUNGEN.linkUngueltig })
    render(<BestaetigenSeite tokenHash="alt" />)
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "E-Mail bestätigen" })))
    expect(await screen.findByText(MELDUNGEN.linkUngueltig)).toBeInTheDocument()
    expect(screen.getByLabelText(/^E-Mail/)).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Neuen Link senden" })).toBeInTheDocument()
  })

  it("zeigt ohne Token sofort den Fehlerzustand", () => {
    render(<BestaetigenSeite />)
    expect(screen.getByText(MELDUNGEN.linkUngueltig)).toBeInTheDocument()
  })
})
