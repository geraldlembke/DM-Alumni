import { act, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { RegistrierungsFormular } from "./registrierungs-formular"

const m = vi.hoisted(() => ({ registrieren: vi.fn(), erneut: vi.fn() }))
vi.mock("./konto.actions", () => ({ registrieren: m.registrieren, bestaetigungErneutSenden: m.erneut }))
vi.mock("./turnstile-feld", () => ({
  TurnstileFeld: ({ onBereit }: { onBereit?: (b: boolean) => void }) => {
    queueMicrotask(() => onBereit?.(true))
    return <input type="hidden" name="cf-turnstile-response" value="tok" readOnly />
  },
}))

async function ausfuellen(email: string, passwort: string, haken = true) {
  fireEvent.change(screen.getByLabelText(/^E-Mail/), { target: { value: email } })
  fireEvent.change(screen.getByLabelText(/^Passwort/), { target: { value: passwort } })
  if (haken) fireEvent.click(screen.getByRole("checkbox"))
  await act(async () => fireEvent.click(screen.getByRole("button", { name: "Registrieren" })))
}

describe("RegistrierungsFormular", () => {
  beforeEach(() => {
    m.registrieren.mockReset().mockResolvedValue({ status: "erfolg", meldung: "Schau in dein Postfach – wir haben dir einen Bestätigungslink geschickt.", email: "lea@web.de" })
  })

  it("hat E-Mail, Passwort, Haken mit Links zu Nutzungsbedingungen und Datenschutz (AC-15, AC-19)", () => {
    render(<RegistrierungsFormular />)
    expect(screen.getByLabelText(/^E-Mail/)).toHaveAttribute("autocomplete", "email")
    expect(screen.getByLabelText(/^Passwort/)).toHaveAttribute("autocomplete", "new-password")
    expect(screen.getByRole("link", { name: "Nutzungsbedingungen" })).toHaveAttribute("href", "/nutzungsbedingungen")
    expect(screen.getByRole("link", { name: "Datenschutzerklärung" })).toHaveAttribute("href", "/datenschutz")
    expect(screen.getByRole("link", { name: "Anmelden" })).toHaveAttribute("href", "/anmelden")
  })

  it("prüft schon im Browser und schickt nichts mit ungültiger E-Mail oder kurzem Passwort ab (AC-3, AC-16)", async () => {
    render(<RegistrierungsFormular />)
    await waitFor(() => expect(screen.getByRole("button", { name: "Registrieren" })).toBeEnabled())
    await ausfuellen("lea@", "kurz", false)
    expect(await screen.findByText("Bitte gib eine gültige E-Mail-Adresse ein.")).toBeInTheDocument()
    expect(screen.getByText("Dein Passwort braucht mindestens 8 Zeichen.")).toBeInTheDocument()
    expect(screen.getByText("Bitte akzeptiere die Nutzungsbedingungen.")).toBeInTheDocument()
    expect(m.registrieren).not.toHaveBeenCalled()
  })

  it("schickt per POST ohne Daten in der URL und zeigt danach „Schau in dein Postfach“ (AC-1, AC-12)", async () => {
    const { container } = render(<RegistrierungsFormular />)
    expect(container.querySelector("form")).toHaveAttribute("method", "post")
    await waitFor(() => expect(screen.getByRole("button", { name: "Registrieren" })).toBeEnabled())
    await ausfuellen("lea@web.de", "geheim123")
    await waitFor(() => expect(m.registrieren).toHaveBeenCalled())
    const daten = m.registrieren.mock.calls[0][1] as FormData
    expect(daten.get("email")).toBe("lea@web.de")
    expect(daten.get("nutzungsbedingungen")).toBe("on")
    expect(daten.get("cf-turnstile-response")).toBe("tok")
    expect(await screen.findByText(/Schau in dein Postfach/)).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Erneut senden" })).toBeInTheDocument()
  })
})
