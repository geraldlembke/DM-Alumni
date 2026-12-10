import { act, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { AnmeldeFormular } from "./anmelde-formular"
import { MELDUNGEN } from "./konto.rules"

const m = vi.hoisted(() => ({ anmelden: vi.fn(), erneut: vi.fn() }))
vi.mock("./konto.actions", () => ({ anmelden: m.anmelden, bestaetigungErneutSenden: m.erneut }))
vi.mock("./turnstile-feld", () => ({
  TurnstileFeld: ({ onBereit }: { onBereit?: (b: boolean) => void }) => {
    queueMicrotask(() => onBereit?.(true))
    return <input type="hidden" name="cf-turnstile-response" value="tok" readOnly />
  },
}))

async function anmeldenMit(email: string, passwort: string) {
  await waitFor(() => expect(screen.getByRole("button", { name: "Anmelden" })).toBeEnabled())
  fireEvent.change(screen.getByLabelText("E-Mail"), { target: { value: email } })
  fireEvent.change(screen.getByLabelText("Passwort"), { target: { value: passwort } })
  await act(async () => fireEvent.click(screen.getByRole("button", { name: "Anmelden" })))
}

describe("AnmeldeFormular", () => {
  // In braces: a function returned from beforeEach runs as teardown, and mockReset returns the mock.
  beforeEach(() => {
    m.anmelden.mockReset()
  })

  it("bietet Passwort vergessen und Registrieren an und nutzt den Passwort-Manager (AC-19)", () => {
    render(<AnmeldeFormular />)
    expect(screen.getByLabelText("E-Mail")).toHaveAttribute("autocomplete", "username")
    expect(screen.getByLabelText("Passwort")).toHaveAttribute("autocomplete", "current-password")
    expect(screen.getByRole("link", { name: "Passwort vergessen?" })).toHaveAttribute("href", "/passwort-vergessen")
    expect(screen.getByRole("link", { name: "Registrieren" })).toHaveAttribute("href", "/registrieren")
  })

  it("schickt das Rückkehr-Ziel mit (AC-6)", async () => {
    m.anmelden.mockResolvedValue({ status: "leer" })
    render(<AnmeldeFormular weiter="/konto" />)
    await anmeldenMit("lea@web.de", "geheim123")
    await waitFor(() => expect(m.anmelden).toHaveBeenCalled())
    expect((m.anmelden.mock.calls[0][1] as FormData).get("weiter")).toBe("/konto")
  })

  it("zeigt die Sammelmeldung und leert das Passwort (AC-10)", async () => {
    m.anmelden.mockResolvedValue({ status: "fehler", meldung: MELDUNGEN.falscheDaten, email: "lea@web.de" })
    render(<AnmeldeFormular />)
    await anmeldenMit("lea@web.de", "falsch123")
    expect(await screen.findByText(MELDUNGEN.falscheDaten)).toBeInTheDocument()
    expect(screen.getByLabelText("Passwort")).toHaveValue("")
    expect(screen.getByLabelText("E-Mail")).toHaveValue("lea@web.de")
  })

  it("fängt einen Netzfehler ab: Meldung statt Absturz, die E-Mail bleibt (BUG-9, EC-3, EC-6)", async () => {
    m.anmelden.mockRejectedValue(new TypeError("Failed to fetch"))
    render(<AnmeldeFormular />)
    await anmeldenMit("lea@web.de", "geheim123")
    expect(await screen.findByText(/Keine Verbindung – deine Eingaben sind noch da/)).toBeInTheDocument()
    expect(screen.getByLabelText("E-Mail")).toHaveValue("lea@web.de")
  })

  it("zeigt „zu viele Versuche“ (AC-8)", async () => {
    m.anmelden.mockResolvedValue({ status: "fehler", meldung: MELDUNGEN.zuViele })
    render(<AnmeldeFormular />)
    await anmeldenMit("lea@web.de", "falsch123")
    expect(await screen.findByText(MELDUNGEN.zuViele)).toBeInTheDocument()
  })

  it("bietet bei unbestätigter Adresse das erneute Senden an (AC-17)", async () => {
    m.anmelden.mockResolvedValue({ status: "fehler", meldung: MELDUNGEN.nichtBestaetigt, nichtBestaetigt: true, email: "lea@web.de" })
    render(<AnmeldeFormular />)
    await anmeldenMit("lea@web.de", "geheim123")
    expect(await screen.findByRole("button", { name: "Bestätigungslink erneut senden" })).toBeInTheDocument()
  })
})
