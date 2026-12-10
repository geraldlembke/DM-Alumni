import { render, screen, within } from "@testing-library/react"
import { WasDichErwartet } from "./was-dich-erwartet"

describe("WasDichErwartet", () => {
  it("hat die h2 und den Anker für den Umschauen-Button", () => {
    const { container } = render(<WasDichErwartet />)
    expect(screen.getByRole("heading", { level: 2, name: "Was dich erwartet" })).toBeInTheDocument()
    expect(container.querySelector("#was-dich-erwartet")).not.toBeNull()
  })

  it("zeigt drei nummerierte Kacheln nur mit Titel, ohne Jobbörse, Beschreibung und Fußzeile", () => {
    const { container } = render(<WasDichErwartet />)
    const kacheln = within(screen.getByRole("list")).getAllByRole("listitem")
    expect(kacheln.map((k) => k.textContent)).toEqual(["01Mitglieder", "02Chats", "03Beiträge"])
    expect(container.textContent).not.toMatch(/Ohne Hochglanz|Demo|Jobbörse/)
  })

  it("hat keine schwarze Kachel (Design-Guide: keine schwarzen Flächen)", () => {
    const { container } = render(<WasDichErwartet />)
    expect(container.querySelector(".bg-foreground")).toBeNull()
  })
})
