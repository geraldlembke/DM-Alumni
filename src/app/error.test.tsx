import { fireEvent, render, screen } from "@testing-library/react"
import Fehler from "./error"
import GlobalerFehler from "./global-error"

// PROJ-3 BUG-1, PROJ-2 BUG-9: an error boundary in German instead of Next's default page.
describe("Fehlerseite", () => {
  it("sagt in einfachen Worten, was los ist, und bietet „Erneut versuchen“ und die Startseite", () => {
    const reset = vi.fn()
    render(<Fehler error={new Error("kaputt")} reset={reset} />)
    expect(screen.getByRole("main")).toHaveAttribute("id", "inhalt")
    expect(screen.getByRole("heading", { level: 1, name: "Etwas ist schiefgelaufen" })).toBeInTheDocument()
    expect(screen.getByRole("contentinfo")).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: /Erneut versuchen/ }))
    expect(reset).toHaveBeenCalledOnce()
    expect(screen.getByRole("link", { name: "Zur Startseite" })).toHaveAttribute("href", "/")
    expect(screen.queryByText(/kaputt/)).toBeNull()
  })
})

describe("Globale Fehlerseite", () => {
  it("ist deutsch, bietet „Erneut versuchen“ und die Startseite", () => {
    const reset = vi.fn()
    // It brings its own html and body; rendered into a div, only the content matters here.
    vi.spyOn(console, "error").mockImplementation(() => {})
    render(<GlobalerFehler error={new Error("kaputt")} reset={reset} />)
    expect(screen.getByRole("heading", { level: 1, name: "Etwas ist schiefgelaufen" })).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Erneut versuchen" }))
    expect(reset).toHaveBeenCalledOnce()
    expect(screen.getByRole("link", { name: "Zur Startseite" })).toHaveAttribute("href", "/")
  })
})
