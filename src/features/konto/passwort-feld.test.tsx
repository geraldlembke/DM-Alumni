import { fireEvent, render, screen } from "@testing-library/react"
import { PasswortFeld } from "./passwort-feld"

describe("PasswortFeld", () => {
  it("ist verdeckt und lässt sich über einen beschrifteten Button anzeigen und verbergen (AC-19)", () => {
    render(
      <>
        <label htmlFor="pw">Passwort</label>
        <PasswortFeld id="pw" name="passwort" autoComplete="current-password" />
      </>
    )
    const feld = screen.getByLabelText("Passwort")
    expect(feld).toHaveAttribute("type", "password")
    expect(feld).toHaveAttribute("autocomplete", "current-password")

    const schalter = screen.getByRole("button", { name: /Passwort anzeigen/ })
    expect(schalter).toHaveAttribute("aria-pressed", "false")
    expect(schalter).toHaveAttribute("type", "button")
    fireEvent.click(schalter)
    expect(feld).toHaveAttribute("type", "text")
    expect(screen.getByRole("button", { name: /Passwort verbergen/ })).toHaveAttribute("aria-pressed", "true")
  })

  it("übergibt autocomplete für neue Passwörter, damit der Passwort-Manager eins vorschlagen kann", () => {
    render(<PasswortFeld id="neu" aria-label="Neues Passwort" autoComplete="new-password" />)
    expect(screen.getByLabelText("Neues Passwort")).toHaveAttribute("autocomplete", "new-password")
  })
})
