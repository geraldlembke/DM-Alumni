import { renderToString } from "react-dom/server"
import { fireEvent, render, screen } from "@testing-library/react"
import { NachrichtEingabe } from "./nachricht-eingabe"

// PROJ-7 BUG-7: before hydration a native submit must never put the message into the URL.
describe("NachrichtEingabe vor der Hydration", () => {
  it("sendet per POST und hat den Senden-Knopf im Server-HTML gesperrt", () => {
    const html = renderToString(<NachrichtEingabe onSenden={vi.fn()} />)
    const dok = new DOMParser().parseFromString(html, "text/html")
    expect(dok.querySelector("form")?.getAttribute("method")).toBe("post")
    expect(dok.querySelector('button[type="submit"]')?.hasAttribute("disabled")).toBe(true)
  })

  it("sendet nach der Hydration wie gewohnt", () => {
    const onSenden = vi.fn()
    render(<NachrichtEingabe onSenden={onSenden} />)
    fireEvent.change(screen.getByLabelText("Nachricht schreiben"), { target: { value: "Hallo!" } })
    fireEvent.click(screen.getByRole("button", { name: "Senden" }))
    expect(onSenden).toHaveBeenCalledWith("Hallo!")
  })
})
