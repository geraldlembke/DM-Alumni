import { fotoEntwurfHochladen, fotoEntwurfVerwerfen, profilSpeichern, type ProfilZustand } from "./profil.actions"

const { KeinBild } = vi.hoisted(() => ({ KeinBild: class KeinBild extends Error {} }))

const m = vi.hoisted(() => ({
  nutzer: vi.fn(),
  update: vi.fn(),
  eq: vi.fn(),
  upload: vi.fn(),
  remove: vi.fn(),
  list: vi.fn(),
  aufbereiten: vi.fn(),
  eigenesProfil: vi.fn(),
  revalidatePath: vi.fn(),
}))

vi.mock("server-only", () => ({}))
vi.mock("next/cache", () => ({ revalidatePath: m.revalidatePath }))
vi.mock("next/navigation", () => ({
  redirect: (ziel: string) => {
    throw new Error(`REDIRECT:${ziel}`)
  },
}))
vi.mock("@/lib/supabase/nutzer", () => ({ angemeldeterNutzer: m.nutzer }))
vi.mock("@/lib/bild", () => ({ KeinBild, profilbildAufbereiten: m.aufbereiten }))
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    from: () => ({
      update: (werte: unknown) => {
        m.update(werte)
        return { eq: async (...args: unknown[]) => m.eq(...args) }
      },
    }),
    storage: { from: () => ({ upload: m.upload, remove: m.remove, list: m.list }) },
  }),
}))
vi.mock("./profil.data", async (original) => ({
  ...(await original<typeof import("./profil.data")>()),
  eigenesProfil: m.eigenesProfil,
  fotoAdresse: async (pfad: string | null) => (pfad ? `https://signiert/${pfad}` : null),
}))

const leer: ProfilZustand = { status: "leer" }
const lea = { id: "u-1", email: "lea@web.de" }

function formular(werte: Record<string, string | string[]>) {
  const fd = new FormData()
  for (const [name, wert] of Object.entries(werte)) {
    for (const w of Array.isArray(wert) ? wert : [wert]) fd.append(name, w)
  }
  return fd
}

const gueltig = {
  vorname: "Lea",
  nachname: "Weber",
  studiengang: "MMK",
  anfangsjahr: "2024",
  stadt: "Mannheim",
  interessen: ["UX", " ux "],
  berufSichtbar: "on",
}

const vollstaendig = { vorname: "Lea", nachname: "Weber", studiengang: "MMK", anfangsjahr: 2024, fotoPfad: "u-1/alt.webp" }

const ENTWURF = "u-1/0b3c7a8e-1111-4222-8333-944455556666.webp"

describe("profilSpeichern", () => {
  beforeEach(() => {
    Object.values(m).forEach((f) => f.mockReset())
    m.nutzer.mockResolvedValue(lea)
    m.eq.mockResolvedValue({ error: null })
    m.list.mockResolvedValue({ data: [] })
    m.remove.mockResolvedValue({ error: null })
    m.eigenesProfil.mockResolvedValue(vollstaendig)
  })

  it("schickt Ausgeloggte zur Anmeldung", async () => {
    m.nutzer.mockResolvedValue(null)
    await expect(profilSpeichern(leer, formular(gueltig))).rejects.toThrow("REDIRECT:/anmelden")
    expect(m.update).not.toHaveBeenCalled()
  })

  it("speichert nichts und meldet Fehler am Feld, wenn Pflichtfelder fehlen (AC-3)", async () => {
    const z = await profilSpeichern(leer, formular({ ...gueltig, vorname: "", anfangsjahr: "20" }))
    expect(z.status).toBe("fehler")
    expect(Object.keys(z.feldFehler ?? {})).toEqual(["vorname", "anfangsjahr"])
    expect(m.update).not.toHaveBeenCalled()
  })

  it("schreibt nur die eigene Zeile, bereinigt und leitet mit Bestätigung weiter (AC-4, AC-8)", async () => {
    await expect(profilSpeichern(leer, formular(gueltig))).rejects.toThrow("REDIRECT:/profil?hinweis=profil-gespeichert")
    expect(m.eq).toHaveBeenCalledWith("id", "u-1")
    expect(m.update).toHaveBeenCalledWith(
      expect.objectContaining({
        vorname: "Lea",
        anfangsjahr: 2024,
        interessen: ["UX"],
        stadt_sichtbar: false,
        beruf_sichtbar: true,
        linkedin_sichtbar: false,
      })
    )
    expect(m.update.mock.calls[0]![0]).not.toHaveProperty("id")
  })

  it("führt nach dem ersten vollständigen Speichern zur Übersicht (AC-25)", async () => {
    m.eigenesProfil.mockResolvedValue({ ...vollstaendig, vorname: null, studiengang: null })
    await expect(profilSpeichern(leer, formular(gueltig))).rejects.toThrow("REDIRECT:/dashboard?hinweis=profil-angelegt")
    m.eigenesProfil.mockResolvedValue(null)
    await expect(profilSpeichern(leer, formular(gueltig))).rejects.toThrow("REDIRECT:/dashboard?hinweis=profil-angelegt")
  })

  it("meldet einen technischen Fehler verständlich (EC-2)", async () => {
    m.eq.mockResolvedValue({ error: { message: "kaputt" } })
    vi.spyOn(console, "error").mockImplementation(() => {})
    const z = await profilSpeichern(leer, formular(gueltig))
    expect(z).toMatchObject({ status: "fehler", meldung: expect.stringContaining("schiefgelaufen") })
  })
})

describe("Foto beim Speichern (AC-12, EC-9)", () => {
  beforeEach(() => {
    Object.values(m).forEach((f) => f.mockReset())
    m.nutzer.mockResolvedValue(lea)
    m.eq.mockResolvedValue({ error: null })
    m.remove.mockResolvedValue({ error: null })
    m.list.mockResolvedValue({ data: [{ name: "alt.webp" }, { name: "0b3c7a8e-1111-4222-8333-944455556666.webp" }, { name: "liegengeblieben.webp" }] })
    m.eigenesProfil.mockResolvedValue({ fotoPfad: "u-1/alt.webp" })
  })

  it("übernimmt einen Entwurf erst beim Speichern und räumt alles andere weg", async () => {
    await expect(profilSpeichern(leer, formular({ ...gueltig, fotoAktion: "neu", fotoPfad: ENTWURF }))).rejects.toThrow("REDIRECT:")
    expect(m.update).toHaveBeenCalledWith(expect.objectContaining({ foto_pfad: ENTWURF }))
    expect(m.remove).toHaveBeenCalledWith(["u-1/alt.webp", "u-1/liegengeblieben.webp"])
  })

  it("entfernt das Foto beim Speichern", async () => {
    await expect(profilSpeichern(leer, formular({ ...gueltig, fotoAktion: "entfernen" }))).rejects.toThrow("REDIRECT:")
    expect(m.update).toHaveBeenCalledWith(expect.objectContaining({ foto_pfad: null }))
  })

  it("lässt das Foto ohne Änderung in Ruhe und löscht nur liegengebliebene Entwürfe", async () => {
    await expect(profilSpeichern(leer, formular(gueltig))).rejects.toThrow("REDIRECT:")
    expect(m.update.mock.calls[0]![0]).not.toHaveProperty("foto_pfad")
    expect(m.remove).toHaveBeenCalledWith(["u-1/0b3c7a8e-1111-4222-8333-944455556666.webp", "u-1/liegengeblieben.webp"])
  })

  it("räumt auch ab der 101. Datei auf (BUG-8)", async () => {
    // Like storage-js: without a limit only the first 100 entries come back.
    const alle = Array.from({ length: 250 }, (_, i) => ({ name: `f${i}.webp` }))
    m.list.mockImplementation(async (_pfad: string, optionen?: { limit?: number; offset?: number }) => {
      const ab = optionen?.offset ?? 0
      return { data: alle.slice(ab, ab + (optionen?.limit ?? 100)), error: null }
    })
    await expect(profilSpeichern(leer, formular(gueltig))).rejects.toThrow("REDIRECT:")
    const geloescht = m.remove.mock.calls.flatMap(([pfade]) => pfade as string[])
    expect(geloescht).toHaveLength(250)
    expect(geloescht).toContain("u-1/f249.webp")
  })

  it("nimmt keine fremden Pfade an (AC-8)", async () => {
    const z = await profilSpeichern(leer, formular({ ...gueltig, fotoAktion: "neu", fotoPfad: "u-2/0b3c7a8e-1111-4222-8333-944455556666.webp" }))
    expect(z.status).toBe("fehler")
    expect(m.update).not.toHaveBeenCalled()
  })
})

describe("fotoEntwurfHochladen", () => {
  beforeEach(() => {
    Object.values(m).forEach((f) => f.mockReset())
    m.nutzer.mockResolvedValue(lea)
    m.upload.mockResolvedValue({ error: null })
    m.aufbereiten.mockResolvedValue(Buffer.from("webp"))
  })

  function mitFoto(typ = "image/jpeg", ausschnitt?: Record<string, string>) {
    const fd = new FormData()
    fd.append("foto", new Blob(["bild"], { type: typ }), "foto.jpg")
    for (const [k, v] of Object.entries(ausschnitt ?? {})) fd.append(k, v)
    return fd
  }

  it("lehnt falsche Dateien ab und lädt nichts hoch (EC-6)", async () => {
    expect(await fotoEntwurfHochladen({ status: "leer" }, mitFoto("application/pdf"))).toMatchObject({ status: "fehler" })
    m.aufbereiten.mockRejectedValue(new KeinBild("kein Bild"))
    expect(await fotoEntwurfHochladen({ status: "leer" }, mitFoto())).toMatchObject({ status: "fehler" })
    expect(m.upload).not.toHaveBeenCalled()
  })

  it("schneidet zu, lädt als Entwurf in den eigenen Ordner und ändert das Profil nicht (AC-12, AC-14, AC-19)", async () => {
    const z = await fotoEntwurfHochladen({ status: "leer" }, mitFoto("image/jpeg", { x: "10", y: "20", breite: "300", hoehe: "300" }))
    expect(m.aufbereiten).toHaveBeenCalledWith(expect.any(ArrayBuffer), { x: 10, y: 20, breite: 300, hoehe: 300 })
    const [pfad, , optionen] = m.upload.mock.calls[0]!
    expect(pfad).toMatch(/^u-1\/[0-9a-f-]{36}\.webp$/)
    expect(optionen).toMatchObject({ contentType: "image/webp" })
    expect(m.update).not.toHaveBeenCalled()
    expect(z).toMatchObject({ status: "erfolg", fotoPfad: pfad, fotoAdresse: `https://signiert/${pfad}` })
  })
})

describe("fotoEntwurfVerwerfen", () => {
  beforeEach(() => {
    Object.values(m).forEach((f) => f.mockReset())
    m.nutzer.mockResolvedValue(lea)
    m.remove.mockResolvedValue({ error: null })
    m.eigenesProfil.mockResolvedValue({ fotoPfad: "u-1/alt.webp" })
  })

  it("löscht einen eigenen Entwurf, aber nie das gespeicherte oder fremde Fotos (AC-12)", async () => {
    await fotoEntwurfVerwerfen(ENTWURF)
    expect(m.remove).toHaveBeenCalledWith([ENTWURF])
    m.remove.mockReset()
    m.eigenesProfil.mockResolvedValue({ fotoPfad: ENTWURF })
    await fotoEntwurfVerwerfen(ENTWURF)
    await fotoEntwurfVerwerfen("u-2/0b3c7a8e-1111-4222-8333-944455556666.webp")
    expect(m.remove).not.toHaveBeenCalled()
  })
})
