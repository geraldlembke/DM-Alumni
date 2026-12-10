import { Editor } from "@tiptap/core"
import { NodeSelection } from "@tiptap/pm/state"
import { beitragsErweiterungen, bildEinfuegen } from "./beitrag-editor"

vi.mock("./wissen.actions", () => ({ beitragsbildHochladen: vi.fn() }))

// PROJ-9 BUG-15: an image stays selected for choosing its size (AC-19, AC-20) – inserting another one must
// not replace it.
describe("bildEinfuegen", () => {
  it("setzt ein neues Bild hinter ein markiertes, statt es zu ersetzen", () => {
    const editor = new Editor({
      extensions: beitragsErweiterungen,
      content: {
        type: "doc",
        content: [
          { type: "paragraph", content: [{ type: "text", text: "vorher" }] },
          { type: "image", attrs: { src: "https://signiert/alt", alt: "alt", pfad: "u-1/alt.webp" } },
          { type: "paragraph", content: [{ type: "text", text: "nachher" }] },
        ],
      },
    })
    editor.view.dispatch(editor.state.tr.setSelection(NodeSelection.create(editor.state.doc, 8)))
    expect(editor.isActive("image")).toBe(true)
    bildEinfuegen(editor, { src: "https://signiert/neu", alt: "neu", pfad: "u-1/neu.webp" })
    const bilder = (editor.getJSON().content ?? []).filter((b) => b.type === "image").map((b) => b.attrs?.pfad)
    expect(bilder).toEqual(["u-1/alt.webp", "u-1/neu.webp"])
    editor.destroy()
  })
})
