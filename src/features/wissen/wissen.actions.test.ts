import { beitragLoeschen, beitragsbildHochladen, beitragSpeichern, type WissenZustand } from "./wissen.actions"

const m = vi.hoisted(() => ({
  nutzer: vi.fn(),
  upsert: vi.fn(),
  update: vi.fn(),
  delete: vi.fn(),
  eq: vi.fn(),
  antwort: vi.fn(),
  vorhanden: vi.fn(),
  liste: vi.fn(),
  entfernen: vi.fn(),
  hochladen: vi.fn(),
  aufbereiten: vi.fn(),
}))
const { KeinBild } = vi.hoisted(() => ({ KeinBild: class KeinBild extends Error {} }))

vi.mock("server-only", () => ({}))
const neuLaden = vi.hoisted(() => vi.fn())
vi.mock("next/cache", () => ({ revalidatePath: neuLaden }))
vi.mock("next/navigation", () => ({
  redirect: (ziel: string) => {
    throw new Error(`REDIRECT:${ziel}`)
  },
}))
vi.mock("@/lib/supabase/nutzer", () => ({ angemeldeterNutzer: m.nutzer }))
vi.mock("@/lib/bild", () => ({ KeinBild, beitragsbildAufbereiten: m.aufbereiten }))
vi.mock("@/lib/supabase/profilfoto", () => ({ BEITRAGSBILD_BUCKET: "beitragsbilder", fotoSignieren: async (p: string) => `https://signiert/${p}` }))
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    storage: { from: () => ({ list: m.liste, remove: m.entfernen, upload: m.hochladen }) },
    from: () => {
      const kette: Record<string, unknown> = {}
      kette.upsert = (...a: unknown[]) => (m.upsert(...a), kette)
      kette.update = (...a: unknown[]) => (m.update(...a), kette)
      kette.delete = (...a: unknown[]) => (m.delete(...a), kette)
      kette.eq = (...a: unknown[]) => (m.eq(...a), kette)
      kette.select = () => kette
      kette.maybeSingle = () => m.vorhanden()
      kette.then = (fertig: (w: unknown) => unknown) => Promise.resolve(m.antwort()).then(fertig)
      return kette
    },
  }),
}))

const leer: WissenZustand = { status: "leer" }
const CLIENT = "0b3c7a8e-1111-4222-8333-944455556666"

function formular(werte: Record<string, string>) {
  const fd = new FormData()
  for (const [k, v] of Object.entries(werte)) fd.append(k, v)
  return fd
}

const gueltig = { titel: "Mein Weg in die Agentur", thema: "sonstiges", text: "Nach dem Studium habe ich …".padEnd(40, "."), clientId: CLIENT }

beforeEach(() => {
  Object.values(m).forEach((f) => f.mockReset())
  m.nutzer.mockResolvedValue({ id: "u-1", email: "lea@web.de" })
  m.liste.mockResolvedValue({ data: [] })
  m.entfernen.mockResolvedValue({ error: null })
})

const BILD = "u-1/0b3c7a8e-1111-4222-8333-944455556666.webp"
const dokument = (bilder: string[]) =>
  JSON.stringify({
    type: "doc",
    content: [
      { type: "paragraph", content: [{ type: "text", text: "Nach dem Studium bin ich in eine Agentur gegangen." }] },
      ...bilder.map((pfad) => ({ type: "image", attrs: { pfad, alt: "Bild", src: "https://signiert/x" } })),
      { type: "codeBlock", content: [{ type: "text", text: "<script>" }] },
    ],
  })

describe("beitragSpeichern mit Editor-Inhalt (AC-12, AC-14, EC-7)", () => {
  it("speichert das geprüfte Dokument und den reinen Text daraus", async () => {
    m.antwort.mockReturnValue({ data: [{ id: "b-1" }], error: null })
    await expect(beitragSpeichern(null, leer, formular({ ...gueltig, text: "", inhalt: dokument([BILD]) }))).rejects.toThrow("REDIRECT:/dashboard/beitraege/b-1")
    const gespeichert = m.upsert.mock.calls[0]![0]
    expect(gespeichert.text).toBe("Nach dem Studium bin ich in eine Agentur gegangen.")
    expect(gespeichert.inhalt.content.map((b: { type: string }) => b.type)).toEqual(["paragraph", "image"])
    expect(gespeichert.inhalt.content[1].attrs).toEqual({ pfad: BILD, alt: "Bild" })
  })

  it("lehnt mehr als 10 Bilder ab", async () => {
    const elf = Array.from({ length: 11 }, (_, i) => `u-1/0b3c7a8e-1111-4222-8333-9444555566${String(i).padStart(2, "0")}.webp`)
    const z = await beitragSpeichern(null, leer, formular({ ...gueltig, text: "", inhalt: dokument(elf) }))
    expect(z.feldFehler?.text).toMatch(/Höchstens 10 Bilder/)
    expect(m.upsert).not.toHaveBeenCalled()
  })

  it("räumt nach dem Speichern Bilder weg, die kein Beitrag mehr nutzt", async () => {
    m.antwort.mockReturnValue({ data: [{ id: "b-1", inhalt: JSON.parse(dokument([BILD])) }], error: null })
    m.liste.mockResolvedValue({ data: [{ name: "0b3c7a8e-1111-4222-8333-944455556666.webp" }, { name: "alt.webp" }] })
    await expect(beitragSpeichern("b-1", leer, formular({ ...gueltig, text: "", inhalt: dokument([BILD]) }))).rejects.toThrow("REDIRECT:")
    expect(m.entfernen).toHaveBeenCalledWith(["u-1/alt.webp"])
  })

  it("löscht nichts, wenn die Liste der genutzten Bilder nicht lesbar ist, und meldet trotzdem Erfolg (BUG-29)", async () => {
    m.antwort
      .mockReturnValueOnce({ data: [{ id: "b-1" }], error: null })
      .mockReturnValueOnce({ data: null, error: { message: "timeout" } })
    m.liste.mockResolvedValue({ data: [{ name: "genutzt-in-b2.webp" }, { name: "genutzt-in-b3.webp" }] })
    vi.spyOn(console, "error").mockImplementation(() => {})
    await expect(beitragSpeichern("b-1", leer, formular({ ...gueltig, text: "", inhalt: dokument([BILD]) }))).rejects.toThrow("REDIRECT:/dashboard/beitraege/b-1")
    expect(m.entfernen).not.toHaveBeenCalled()
  })

  it("räumt auch ab der 101. Datei auf (BUG-8)", async () => {
    // Like storage-js: without a limit only the first 100 entries come back.
    const alle = Array.from({ length: 250 }, (_, i) => ({ name: `f${i}.webp` }))
    m.liste.mockImplementation(async (_pfad: string, optionen?: { limit?: number; offset?: number }) => {
      const ab = optionen?.offset ?? 0
      return { data: alle.slice(ab, ab + (optionen?.limit ?? 100)), error: null }
    })
    m.antwort.mockReturnValue({ data: [{ id: "b-1", inhalt: JSON.parse(dokument([BILD])) }], error: null })
    await expect(beitragSpeichern("b-1", leer, formular({ ...gueltig, text: "", inhalt: dokument([BILD]) }))).rejects.toThrow("REDIRECT:")
    const geloescht = m.entfernen.mock.calls.flatMap(([pfade]) => pfade as string[])
    expect(geloescht).toHaveLength(250)
    expect(geloescht).toContain("u-1/f249.webp")
  })
})

describe("beitragsbildHochladen (AC-14, AC-16, EC-6)", () => {
  function mitBild(typ = "image/jpeg") {
    const fd = new FormData()
    fd.append("bild", new Blob(["bild"], { type: typ }), "foto.jpg")
    return fd
  }

  it("lehnt falsche Dateien ab", async () => {
    expect(await beitragsbildHochladen(mitBild("application/pdf"))).toMatchObject({ status: "fehler" })
    m.aufbereiten.mockRejectedValue(new KeinBild("nein"))
    expect(await beitragsbildHochladen(mitBild())).toMatchObject({ status: "fehler" })
    expect(m.hochladen).not.toHaveBeenCalled()
  })

  it("lädt das aufbereitete Bild in den eigenen Ordner und gibt eine signierte Adresse zurück", async () => {
    m.aufbereiten.mockResolvedValue(Buffer.from("webp"))
    m.hochladen.mockResolvedValue({ error: null })
    const z = await beitragsbildHochladen(mitBild())
    const [pfad, , optionen] = m.hochladen.mock.calls[0]!
    expect(pfad).toMatch(/^u-1\/[0-9a-f-]{36}\.webp$/)
    expect(optionen).toMatchObject({ contentType: "image/webp" })
    expect(z).toEqual({ status: "erfolg", pfad, adresse: `https://signiert/${pfad}` })
  })

  it("gibt den gewählten Ausschnitt geprüft an die Aufbereitung weiter (AC-18)", async () => {
    m.aufbereiten.mockReset().mockResolvedValue(Buffer.from("webp"))
    m.hochladen.mockResolvedValue({ error: null })
    const fd = mitBild()
    for (const [k, v] of Object.entries({ x: "10", y: "20", breite: "300", hoehe: "200" })) fd.set(k, v)
    await beitragsbildHochladen(fd)
    expect(m.aufbereiten).toHaveBeenCalledWith(expect.any(ArrayBuffer), { x: 10, y: 20, breite: 300, hoehe: 200 })

    m.aufbereiten.mockClear()
    await beitragsbildHochladen(mitBild())
    expect(m.aufbereiten).toHaveBeenCalledWith(expect.any(ArrayBuffer), undefined)

    m.aufbereiten.mockClear()
    fd.set("breite", "-5")
    expect(await beitragsbildHochladen(fd)).toMatchObject({ status: "fehler" })
    expect(m.aufbereiten).not.toHaveBeenCalled()
  })
})

describe("beitragSpeichern", () => {
  it("schickt Ausgeloggte zur Anmeldung (AC-8)", async () => {
    m.nutzer.mockResolvedValue(null)
    await expect(beitragSpeichern(null, leer, formular(gueltig))).rejects.toThrow("REDIRECT:/anmelden")
  })

  it("speichert nichts und meldet Fehler am Feld (AC-5, EC-4)", async () => {
    const z = await beitragSpeichern(null, leer, formular({ ...gueltig, titel: "Hi", text: "x".repeat(10001) }))
    expect(Object.keys(z.feldFehler ?? {})).toEqual(["titel", "text"])
    expect(m.upsert).not.toHaveBeenCalled()
  })

  it("veröffentlicht unter dem eigenen Namen, einmal je Client-ID (AC-4, EC-1)", async () => {
    m.antwort.mockReturnValue({ data: [{ id: "b-1" }], error: null })
    await expect(beitragSpeichern(null, leer, formular(gueltig))).rejects.toThrow("REDIRECT:/dashboard/beitraege/b-1?hinweis=beitrag-veroeffentlicht")
    expect(m.upsert).toHaveBeenCalledWith(
      expect.objectContaining({ autor_id: "u-1", client_id: CLIENT, thema: "sonstiges" }),
      { onConflict: "autor_id,client_id", ignoreDuplicates: true }
    )
  })

  it("findet beim doppelten Absenden den schon angelegten Beitrag (EC-1)", async () => {
    m.antwort.mockReturnValue({ data: [], error: null })
    m.vorhanden.mockResolvedValue({ data: { id: "b-1" } })
    await expect(beitragSpeichern(null, leer, formular(gueltig))).rejects.toThrow("REDIRECT:/dashboard/beitraege/b-1")
  })

  it("verlangt ein vollständiges Profil – die Zugriffsregel lehnt sonst ab (AC-11)", async () => {
    m.antwort.mockReturnValue({ data: null, error: { code: "42501", message: "row-level security" } })
    expect((await beitragSpeichern(null, leer, formular(gueltig))).meldung).toMatch(/Leg zuerst dein Profil an/)
  })

  it("ändert nur eigene Beiträge (AC-6, AC-7)", async () => {
    m.antwort.mockReturnValue({ data: [{ id: "b-1" }], error: null })
    await expect(beitragSpeichern("b-1", leer, formular(gueltig))).rejects.toThrow("REDIRECT:/dashboard/beitraege/b-1?hinweis=beitrag-gespeichert")
    expect(m.eq).toHaveBeenCalledWith("autor_id", "u-1")
    m.antwort.mockReturnValue({ data: [], error: null })
    expect((await beitragSpeichern("fremd", leer, formular(gueltig))).meldung).toMatch(/nur du ändern/)
  })

  it("behält den Text, wenn das Netz weg ist (EC-5)", async () => {
    m.antwort.mockImplementation(() => {
      throw new Error("offline")
    })
    vi.spyOn(console, "error").mockImplementation(() => {})
    expect((await beitragSpeichern(null, leer, formular(gueltig))).meldung).toMatch(/Dein Text bleibt hier stehen/)
  })
})

describe("beitragLoeschen", () => {
  it("löscht nur eigene Beiträge (AC-6, AC-7)", async () => {
    m.antwort.mockReturnValue({ data: [{ id: "b-1" }], error: null })
    await expect(beitragLoeschen("b-1")).rejects.toThrow("REDIRECT:/dashboard/beitraege?hinweis=beitrag-geloescht")
    expect(neuLaden.mock.calls.map((c) => c[0])).toEqual(expect.arrayContaining(["/dashboard/beitraege", "/dashboard"]))
    expect(neuLaden.mock.calls.map((c) => c[0])).not.toContain("/insights")
    expect(m.eq).toHaveBeenCalledWith("autor_id", "u-1")
    m.antwort.mockReturnValue({ data: [], error: null })
    expect((await beitragLoeschen("fremd")).status).toBe("fehler")
  })
})
