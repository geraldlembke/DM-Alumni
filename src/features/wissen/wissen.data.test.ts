import { alleBeitraege, anzahlBeitraege, beitrag } from "./wissen.data"

const BILD = "u-2/0b3c7a8e-1111-4222-8333-944455556666.webp"
const m = vi.hoisted(() => ({ zeilen: [] as unknown[], anzahl: 0 as number | null, fehler: null as null | { message: string }, auswahl: [] as unknown[] }))

vi.mock("server-only", () => ({}))
vi.mock("@/lib/supabase/nutzer", () => ({ angemeldeterNutzer: async () => ({ id: "u-1", email: "lea@web.de" }) }))
vi.mock("@/lib/supabase/profilfoto", () => ({
  BEITRAGSBILD_BUCKET: "beitragsbilder",
  fotosSignieren: async (pfade: (string | null)[]) => new Map(pfade.filter(Boolean).map((p) => [p, `https://signiert/${p}`])),
}))
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    from: (tabelle: string) => {
      const antwort =
        tabelle === "wissensbeitraege" ? { data: m.zeilen, count: m.anzahl, error: m.fehler } : { data: [], error: null }
      const kette = {
        select: (...args: unknown[]) => {
          m.auswahl = args
          return kette
        },
        order: () => kette,
        limit: () => kette,
        in: () => kette,
        eq: () => kette,
        maybeSingle: async () => ({ data: m.zeilen[0] ?? null, error: null }),
        then: (fertig: (w: unknown) => unknown) => Promise.resolve(antwort).then(fertig),
      }
      return kette
    },
  }),
}))

const zeile = (inhalt: unknown, text = "Alter Suchtext, der nicht mehr stimmt") => ({
  id: "b-1",
  autor_id: "u-2",
  titel: "Mein Weg",
  thema: "karriere",
  text,
  inhalt,
  erstellt_am: "2026-11-18T10:00:00Z",
  bearbeitet_am: null,
})

// PROJ-9 BUG-1 (QA): the post columns can be written past the app, so the read path checks every stored
// document against the positive list again instead of trusting its shape.
describe("Lesepfad prüft gespeicherte Dokumente (BUG-1)", () => {
  it("fällt bei kaputtem Inhalt nicht aus und zeigt nur, was die Positivliste erlaubt", async () => {
    m.zeilen = [
      zeile({
        type: "doc",
        content: [
          { type: "image" },
          { type: "image", attrs: { pfad: "u-9/0b3c7a8e-1111-4222-8333-944455556666.webp", alt: "fremd" } },
          { type: "paragraph", content: [{ type: "text", text: "Hallo", marks: [{ type: "link", attrs: { href: "data:text/html,boom" } }] }] },
          { type: "image", attrs: { pfad: BILD, alt: "eigenes" } },
        ],
      }),
      zeile("kein Dokument"),
    ]
    const beitraege = await alleBeitraege()
    expect(beitraege).toHaveLength(2)
    expect(beitraege[0]!.inhalt).toEqual({
      type: "doc",
      content: [{ type: "paragraph", content: [{ type: "text", text: "Hallo" }] }, { type: "image", attrs: { pfad: BILD, alt: "eigenes" } }],
    })
    expect(beitraege[0]!.titelbild).toBe(`https://signiert/${BILD}`)
    expect(beitraege[1]!.inhalt).toEqual({ type: "doc", content: [] })
  })

  it("nimmt Such- und Kurztext aus dem angezeigten Dokument, nicht aus der Textspalte", async () => {
    m.zeilen = [zeile({ type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: "Was wirklich im Beitrag steht" }] }] })]
    expect((await alleBeitraege())[0]!.text).toBe("Was wirklich im Beitrag steht")
    m.zeilen = [zeile(null, "Älterer Beitrag nur als Markdown")]
    expect((await alleBeitraege())[0]!.text).toBe("Älterer Beitrag nur als Markdown")
  })

  it("signiert Bilder auch in Listen", async () => {
    m.zeilen = [
      zeile({
        type: "doc",
        content: [{ type: "bulletList", content: [{ type: "listItem", content: [{ type: "paragraph" }, { type: "image", attrs: { pfad: BILD, alt: "a" } }] }] }],
      }),
    ]
    const voll = await beitrag("b-1")
    expect(JSON.stringify(voll!.inhalt)).toContain(`"src":"https://signiert/${BILD}"`)
  })
})

describe("Lesepfad kappt auf die Grenzen der App (BUG-1)", () => {
  it("zeigt höchstens 10 Bilder, auch wenn mehr gespeichert sind", async () => {
    m.zeilen = [zeile({ type: "doc", content: Array.from({ length: 1500 }, () => ({ type: "image", attrs: { pfad: BILD, alt: "a" } })) })]
    const [b] = await alleBeitraege()
    expect(b!.inhalt!.content).toHaveLength(10)
  })
})

describe("Markdown-Beiträge werden beim Lesen gekürzt (BUG-24)", () => {
  it("schneidet aufgefüllten Text auf die Längengrenze", async () => {
    m.zeilen = [zeile(null, "x".repeat(20) + "\n".repeat(9980) + " ".repeat(200000))]
    const [b] = await alleBeitraege()
    expect(b!.text.length).toBeLessThanOrEqual(10000)
  })
})

describe("anzahlBeitraege", () => {
  it("zählt alle Beiträge, ohne Inhalte zu laden (PROJ-5 AC-17)", async () => {
    m.fehler = null
    m.anzahl = 12
    expect(await anzahlBeitraege()).toBe(12)
    expect(m.auswahl).toEqual(["id", { count: "exact", head: true }])
  })

  it("meldet einen Lesefehler, statt 0 zu zeigen", async () => {
    m.fehler = { message: "kaputt" }
    await expect(anzahlBeitraege()).rejects.toThrow()
    m.fehler = null
  })
})
