import { MAX_TEXT } from "./wissen.schema"
import { alsText, bilderAnpassen, bilderIn, dokumentBereinigen, istEigenesBild, MAX_BILDER, MAX_TIEFE } from "./wissen.dokument.rules"

const ICH = "u-1"
const BILD = "u-1/0b3c7a8e-1111-4222-8333-944455556666.webp"

describe("dokumentBereinigen – Positivliste (AC-12, EC-2)", () => {
  it("behält Absätze, Zwischenüberschriften, Fett, Listen, Links und eigene Bilder", () => {
    const dok = dokumentBereinigen(
      {
        type: "doc",
        content: [
          { type: "heading", attrs: { level: 1 }, content: [{ type: "text", text: "Mein Weg" }] },
          { type: "paragraph", content: [{ type: "text", text: "fett", marks: [{ type: "bold" }] }, { type: "text", text: "DHBW", marks: [{ type: "link", attrs: { href: "https://dhbw.de" } }] }] },
          { type: "bulletList", content: [{ type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: "Punkt" }] }] }] },
          { type: "image", attrs: { pfad: BILD, alt: "Team beim Dreh", src: "https://signiert/x" } },
        ],
      },
      ICH
    )
    expect(dok.content.map((b) => b.type)).toEqual(["heading", "paragraph", "bulletList", "image"])
    expect(dok.content[0]).toMatchObject({ attrs: { level: 2 } })
    expect(dok.content[3]).toEqual({ type: "image", attrs: { pfad: BILD, alt: "Team beim Dreh" } })
  })

  it("verwirft alles andere: fremde Knoten, Code, gefährliche Links, fremde Bilder, eigene Attribute", () => {
    const dok = dokumentBereinigen(
      {
        type: "doc",
        content: [
          { type: "codeBlock", content: [{ type: "text", text: "rm -rf" }] },
          { type: "paragraph", attrs: { style: "x" }, content: [{ type: "text", text: "klick", marks: [{ type: "link", attrs: { href: "javascript:alert(1)" } }, { type: "italic" }] }] },
          { type: "image", attrs: { pfad: "u-2/0b3c7a8e-1111-4222-8333-944455556666.webp", alt: "fremd" } },
          { type: "image", attrs: { pfad: "../profilfotos/u-1/x.webp", alt: "Ausbruch" } },
          { type: "html", text: "<script>alert(1)</script>" },
        ],
      },
      ICH
    )
    expect(dok).toEqual({ type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: "klick" }] }] })
  })

  it("macht aus Unsinn ein leeres Dokument und kürzt lange Bildbeschreibungen", () => {
    expect(dokumentBereinigen("<p>hi</p>", ICH)).toEqual({ type: "doc", content: [] })
    const dok = dokumentBereinigen({ type: "doc", content: [{ type: "image", attrs: { pfad: BILD, alt: "x".repeat(300) } }] }, ICH)
    expect((dok.content[0] as { attrs: { alt: string } }).attrs.alt).toHaveLength(150)
  })
})

describe("alsText und bilderIn", () => {
  it("liefert reinen Text für Suche und Länge, und die Bilder in Reihenfolge (EC-4, AC-15)", () => {
    const dok = dokumentBereinigen(
      {
        type: "doc",
        content: [
          { type: "heading", content: [{ type: "text", text: "Titel" }] },
          { type: "image", attrs: { pfad: BILD, alt: "a" } },
          { type: "paragraph", content: [{ type: "text", text: "Zeile" }, { type: "hardBreak" }, { type: "text", text: "zwei" }] },
          { type: "orderedList", content: [{ type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: "Eins" }] }] }] },
        ],
      },
      ICH
    )
    expect(alsText(dok)).toBe("Titel\n\nZeile\nzwei\n\nEins")
    expect(bilderIn(dok)).toEqual([BILD])
  })

  it("erkennt nur eigene, vom Upload benannte Bilder", () => {
    expect(istEigenesBild(ICH, BILD)).toBe(true)
    expect(istEigenesBild(ICH, "u-1/mein-bild.webp")).toBe(false)
  })
})

// PROJ-9 BUG-2 (QA): the editor allows `paragraph block*` in a list item – the positive list keeps
// everything the editor can produce, so nothing written disappears on saving.
describe("Verschachtelte Listen und Bilder in Listen (BUG-2)", () => {
  const punkt = (text: string, ...weitere: unknown[]) => ({ type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text }] }, ...weitere] })

  it("behält Unterpunkte, Bilder und Zwischenüberschriften im Listenpunkt", () => {
    const dok = dokumentBereinigen(
      {
        type: "doc",
        content: [
          {
            type: "bulletList",
            content: [
              punkt(
                "Oberpunkt",
                { type: "bulletList", content: [punkt("Unterpunkt mit wichtigem Inhalt")] },
                { type: "image", attrs: { pfad: BILD, alt: "Im Punkt" } },
                { type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: "Zwischen" }] }
              ),
            ],
          },
        ],
      },
      ICH
    )
    expect(alsText(dok)).toBe("Oberpunkt\nUnterpunkt mit wichtigem Inhalt\nZwischen")
    expect(bilderIn(dok)).toEqual([BILD])
  })

  it("macht sehr tiefe Verschachtelung flach, ohne Text zu verlieren", () => {
    let liste: unknown = { type: "orderedList", content: [punkt("Ebene 12")] }
    for (let i = 11; i >= 1; i--) liste = { type: "orderedList", content: [punkt(`Ebene ${i}`, liste)] }
    const dok = dokumentBereinigen({ type: "doc", content: [liste] }, ICH)
    expect(alsText(dok)).toBe(Array.from({ length: 12 }, (_, i) => `Ebene ${i + 1}`).join("\n"))
    const tiefe = (b: unknown): number => {
      const k = b as { type: string; content?: unknown[] }
      const kinder = (k.content ?? []).map(tiefe)
      return (k.type.endsWith("List") ? 1 : 0) + (kinder.length ? Math.max(...kinder) : 0)
    }
    expect(tiefe(dok)).toBeLessThanOrEqual(MAX_TIEFE)
  })

  it("setzt einen Absatz an den Anfang eines Punkts, wie der Editor es verlangt", () => {
    const dok = dokumentBereinigen({ type: "doc", content: [{ type: "bulletList", content: [{ type: "listItem", content: [{ type: "image", attrs: { pfad: BILD, alt: "a" } }] }] }] }, ICH)
    expect(dok.content[0]).toEqual({ type: "bulletList", content: [{ type: "listItem", content: [{ type: "paragraph" }, { type: "image", attrs: { pfad: BILD, alt: "a" } }] }] })
  })

  it("ersetzt Bilder auch in Listen (für signierte Adressen)", () => {
    const dok = dokumentBereinigen({ type: "doc", content: [{ type: "bulletList", content: [punkt("x", { type: "image", attrs: { pfad: BILD, alt: "a" } })] }] }, ICH)
    const neu = bilderAnpassen(dok, (b) => ({ ...b, attrs: { ...b.attrs, src: `https://signiert/${b.attrs.pfad}` } }))
    expect(JSON.stringify(neu)).toContain(`https://signiert/${BILD}`)
  })
})

describe("Bildgröße (AC-19)", () => {
  it("übernimmt nur „klein“ und „mittel“, alles andere ist „Groß“ (ohne Merkmal)", () => {
    const dok = dokumentBereinigen(
      {
        type: "doc",
        content: ["klein", "mittel", "gross", "riesig", null].map((groesse) => ({ type: "image", attrs: { pfad: BILD, alt: "a", groesse } })),
      },
      ICH
    )
    expect(dok.content.map((b) => (b as { attrs: { groesse?: string } }).attrs.groesse)).toEqual(["klein", "mittel", undefined, undefined, undefined])
    expect(dok.content[2]).toEqual({ type: "image", attrs: { pfad: BILD, alt: "a" } })
  })
})

describe("Bildposition (AC-20)", () => {
  it("übernimmt „links“ und „rechts“ nur bei kleinen und mittleren Bildern", () => {
    const bild = (groesse: unknown, position: unknown) => ({ type: "image", attrs: { pfad: BILD, alt: "a", groesse, position } })
    const dok = dokumentBereinigen(
      { type: "doc", content: [bild("klein", "links"), bild("mittel", "rechts"), bild("klein", "oben"), bild(null, "links"), bild("mittel", null)] },
      ICH
    )
    expect(dok.content.map((b) => (b as { attrs: { position?: string } }).attrs.position)).toEqual(["links", "rechts", undefined, undefined, undefined])
    expect(dok.content[3]).toEqual({ type: "image", attrs: { pfad: BILD, alt: "a" } })
  })
})

// PROJ-9 BUG-1 (re-verification): written past the app, a document can be nested thousands of levels
// deep under the database's byte limit – the positive list must not walk down that far.
describe("Sehr tiefe Dokumente (BUG-1)", () => {
  it("bricht nicht mit Stack-Überlauf ab und behält den Text der tiefsten Ebene", () => {
    let liste: unknown = { type: "bulletList", content: [{ type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: "ganz unten" }] }] }] }
    for (let i = 0; i < 20000; i++) liste = { type: "bulletList", content: [{ type: "listItem", content: [{ type: "paragraph" }, liste] }] }
    const dok = dokumentBereinigen({ type: "doc", content: [liste] }, ICH)
    expect(alsText(dok)).toContain("ganz unten")
  })

  it("kappt beim Lesen auf die Grenzen der App: Textlänge und Bilderzahl (EC-4, AC-14)", () => {
    const roh = {
      type: "doc",
      content: [
        ...Array.from({ length: 15 }, () => ({ type: "image", attrs: { pfad: BILD, alt: "a" } })),
        { type: "paragraph", content: [{ type: "text", text: "x".repeat(MAX_TEXT * 3) }] },
        { type: "paragraph", content: [{ type: "text", text: "danach" }] },
      ],
    }
    const gekappt = dokumentBereinigen(roh, ICH, { grenzen: true })
    expect(bilderIn(gekappt)).toHaveLength(MAX_BILDER)
    expect(alsText(gekappt).length).toBeLessThanOrEqual(MAX_TEXT)
    // Saving keeps everything, so the form can still say the text is too long (EC-4).
    expect(alsText(dokumentBereinigen(roh, ICH)).length).toBeGreaterThan(MAX_TEXT)
  })
})

// PROJ-9 BUG-13: the editor's ordered list keeps its start number.
describe("Startnummer nummerierter Listen (BUG-13)", () => {
  const ol = (start: unknown) => ({ type: "orderedList", attrs: { start, type: null }, content: [{ type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: "Schritt" }] }] }] })
  it("behält eine Startnummer über 1 und verwirft Unsinn", () => {
    const dok = dokumentBereinigen({ type: "doc", content: [ol(3), ol(1), ol("drei"), ol(-4), ol(10 ** 9)] }, ICH)
    expect(dok.content.map((b) => (b as { attrs?: { start: number } }).attrs?.start)).toEqual([3, undefined, undefined, undefined, undefined])
  })
})

