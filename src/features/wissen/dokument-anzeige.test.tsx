import { render, screen, within } from "@testing-library/react"
import { DokumentAnzeige } from "./dokument-anzeige"
import type { Dokument } from "./wissen.dokument.rules"

// PROJ-9 BUG-2: what the positive list keeps inside a list item is also shown.
describe("DokumentAnzeige mit verschachtelten Listen", () => {
  it("zeigt Unterpunkte und Bilder im Listenpunkt", () => {
    const dok: Dokument = {
      type: "doc",
      content: [
        {
          type: "bulletList",
          content: [
            {
              type: "listItem",
              content: [
                { type: "paragraph", content: [{ type: "text", text: "Oberpunkt" }] },
                { type: "orderedList", content: [{ type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: "Unterpunkt" }] }] }] },
                { type: "image", attrs: { pfad: "u-1/x.webp", alt: "Bild im Punkt", src: "https://signiert/x" } },
              ],
            },
          ],
        },
      ],
    }
    render(<DokumentAnzeige dokument={dok} />)
    const [ober] = screen.getAllByRole("listitem")
    expect(ober).toHaveTextContent("Oberpunkt")
    expect(within(ober!).getByRole("list")).toHaveTextContent("Unterpunkt")
    expect(within(ober!).getByRole("img", { name: "Bild im Punkt" })).toHaveAttribute("src", "https://signiert/x")
  })
})

describe("DokumentAnzeige: Bildgröße (AC-19)", () => {
  it("gibt die gewählte Größe an das Bild weiter, ohne Wahl ist es groß", () => {
    const bild = (groesse?: "klein" | "mittel") => ({ type: "image" as const, attrs: { pfad: "u-1/x.webp", alt: groesse ?? "gross", src: "https://signiert/x", ...(groesse ? { groesse } : {}) } })
    render(<DokumentAnzeige dokument={{ type: "doc", content: [bild("klein"), bild("mittel"), bild()] }} />)
    const rahmen = (name: string) => screen.getByRole("img", { name }).closest("figure")
    expect(rahmen("klein")).toHaveAttribute("data-groesse", "klein")
    expect(rahmen("mittel")).toHaveAttribute("data-groesse", "mittel")
    expect(rahmen("gross")).not.toHaveAttribute("data-groesse")
    expect(rahmen("klein")).toHaveClass("beitrag-bild")
  })
})

describe("DokumentAnzeige: Bildposition (AC-20)", () => {
  it("gibt die Position weiter und lässt Text im Fluss daneben laufen", () => {
    const { container } = render(
      <DokumentAnzeige
        dokument={{
          type: "doc",
          content: [
            { type: "image", attrs: { pfad: "u-1/x.webp", alt: "links", src: "https://signiert/x", groesse: "klein", position: "links" } },
            { type: "paragraph", content: [{ type: "text", text: "Text daneben" }] },
          ],
        }}
      />
    )
    expect(screen.getByRole("img", { name: "links" }).closest("figure")).toHaveAttribute("data-position", "links")
    // Floats only work in normal flow, not in a grid.
    expect(container.firstElementChild).not.toHaveClass("grid")
    expect(container.firstElementChild).toHaveClass("flow-root")
  })
})

describe("DokumentAnzeige: Startnummer (BUG-13)", () => {
  it("beginnt eine nummerierte Liste bei ihrer Startnummer", () => {
    render(<DokumentAnzeige dokument={{ type: "doc", content: [{ type: "orderedList", attrs: { start: 3 }, content: [{ type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: "Dritter" }] }] }] }] }} />)
    expect(screen.getByRole("list")).toHaveAttribute("start", "3")
  })
})

