import { act, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { MELDUNGEN } from "./konto.rules"
import { NeuesPasswortFormular } from "./neues-passwort-formular"
import { PasswortVergessenFormular } from "./passwort-vergessen-formular"

const m = vi.hoisted(() => ({ passwortVergessen: vi.fn(), neuesPasswortSetzen: vi.fn() }))
vi.mock("./konto.actions", () => ({ passwortVergessen: m.passwortVergessen, neuesPasswortSetzen: m.neuesPasswortSetzen }))
vi.mock("./turnstile-feld", () => ({
  TurnstileFeld: ({ onBereit }: { onBereit?: (b: boolean) => void }) => {
    queueMicrotask(() => onBereit?.(true))
    return <input type="hidden" name="cf-turnstile-response" value="tok" readOnly />
  },
}))

describe("PasswortVergessenFormular", () => {
  it("zeigt nach dem Absenden immer dieselbe Bestätigung (AC-10, AC-18)", async () => {
    m.passwortVergessen.mockResolvedValue({ status: "erfolg", meldung: MELDUNGEN.linkGesendet, email: "wer@web.de" })
    render(<PasswortVergessenFormular />)
    await waitFor(() => expect(screen.getByRole("button", { name: "Link senden" })).toBeEnabled())
    fireEvent.change(screen.getByLabelText(/^E-Mail/), { target: { value: "wer@web.de" } })
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Link senden" })))
    expect(await screen.findByText(MELDUNGEN.linkGesendet)).toBeInTheDocument()
    expect((m.passwortVergessen.mock.calls[0][1] as FormData).get("email")).toBe("wer@web.de")
  })
})

describe("NeuesPasswortFormular", () => {
  beforeEach(() => m.neuesPasswortSetzen.mockReset())

  it("schickt das neue Passwort zusammen mit dem Link-Token (AC-18)", async () => {
    m.neuesPasswortSetzen.mockResolvedValue({ status: "leer" })
    render(<NeuesPasswortFormular tokenHash="abc" />)
    expect(screen.getByLabelText(/^Neues Passwort/)).toHaveAttribute("autocomplete", "new-password")
    fireEvent.change(screen.getByLabelText(/^Neues Passwort/), { target: { value: "neuesgeheim" } })
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Passwort speichern" })))
    await waitFor(() => expect(m.neuesPasswortSetzen).toHaveBeenCalled())
    const daten = m.neuesPasswortSetzen.mock.calls[0][1] as FormData
    expect(daten.get("tokenHash")).toBe("abc")
    expect(daten.get("passwort")).toBe("neuesgeheim")
  })

  it("prüft die Mindestlänge vor dem Absenden (AC-16)", async () => {
    render(<NeuesPasswortFormular tokenHash="abc" />)
    fireEvent.change(screen.getByLabelText(/^Neues Passwort/), { target: { value: "kurz" } })
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Passwort speichern" })))
    expect(await screen.findByText("Dein Passwort braucht mindestens 8 Zeichen.")).toBeInTheDocument()
    expect(m.neuesPasswortSetzen).not.toHaveBeenCalled()
  })

  it("bietet bei fehlendem oder abgelaufenem Link einen neuen an (AC-4)", () => {
    render(<NeuesPasswortFormular />)
    expect(screen.getByText(MELDUNGEN.linkUngueltig)).toBeInTheDocument()
    expect(screen.getByRole("link", { name: "Neuen Link anfordern" })).toHaveAttribute("href", "/passwort-vergessen")
  })
})
