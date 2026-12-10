import { alleMitglieder, einMitglied } from "./mitglieder.data"

const m = vi.hoisted(() => ({ nutzer: vi.fn(), von: vi.fn(), eq: vi.fn(), antwort: { data: [] as unknown[], error: null as null | { message: string } }, einzeln: { data: null as unknown, error: null } }))

vi.mock("server-only", () => ({}))
vi.mock("@/lib/supabase/nutzer", () => ({ angemeldeterNutzer: m.nutzer }))
vi.mock("@/lib/supabase/profilfoto", () => ({
  fotosSignieren: async (pfade: (string | null)[]) => new Map(pfade.filter(Boolean).map((p) => [p, `https://signiert/${p}`])),
}))
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    from: (tabelle: string) => {
      m.von(tabelle)
      const kette = {
        select: () => kette,
        order: () => kette,
        eq: (...a: unknown[]) => (m.eq(...a), kette),
        maybeSingle: async () => m.einzeln,
        then: (fertig: (w: unknown) => unknown) => Promise.resolve(m.antwort).then(fertig),
      }
      return kette
    },
  }),
}))

describe("alleMitglieder", () => {
  it("liest nur aus der Sicht für Mitglieder und signiert die Fotos (AC-1, AC-8)", async () => {
    m.nutzer.mockResolvedValue({ id: "u-1", email: "lea@web.de" })
    m.antwort = {
      data: [{ id: "u-2", vorname: "Lisa", nachname: "Müller", studiengang: "MMK", anfangsjahr: 2023, stadt: null, beruf: null, kurzvorstellung: null, interessen: null, linkedin: null, foto_pfad: "u-2/a.webp" }],
      error: null,
    }
    const { mitglieder, ichId } = await alleMitglieder()
    expect(m.von).toHaveBeenCalledWith("profile_fuer_mitglieder")
    expect(m.von).not.toHaveBeenCalledWith("profiles")
    expect(ichId).toBe("u-1")
    expect(mitglieder[0]).toMatchObject({ vorname: "Lisa", interessen: [], fotoAdresse: "https://signiert/u-2/a.webp" })
    expect(mitglieder[0]).not.toHaveProperty("foto_pfad")
  })

  it("liefert ohne Anmeldung nichts (AC-10)", async () => {
    m.nutzer.mockResolvedValue(null)
    m.von.mockReset()
    expect(await alleMitglieder()).toEqual({ mitglieder: [], ichId: null })
    expect(m.von).not.toHaveBeenCalled()
  })
})

describe("einMitglied (PROJ-7 AC-31)", () => {
  it("liest genau ein Mitglied aus der Sicht und signiert das Foto", async () => {
    m.nutzer.mockResolvedValue({ id: "u-1", email: "lea@web.de" })
    m.von.mockReset()
    m.einzeln = { data: { id: "u-2", vorname: "Lisa", nachname: "Müller", studiengang: "MMK", anfangsjahr: 2023, stadt: null, beruf: null, kurzvorstellung: null, interessen: ["Film"], linkedin: null, foto_pfad: "u-2/a.webp" }, error: null }
    const mitglied = await einMitglied("u-2")
    expect(m.von).toHaveBeenCalledWith("profile_fuer_mitglieder")
    expect(m.eq).toHaveBeenCalledWith("id", "u-2")
    expect(mitglied).toMatchObject({ id: "u-2", interessen: ["Film"], fotoAdresse: "https://signiert/u-2/a.webp" })
  })

  it("liefert null ohne Anmeldung oder ohne vollständiges Profil", async () => {
    m.nutzer.mockResolvedValue(null)
    m.von.mockReset()
    expect(await einMitglied("u-2")).toBeNull()
    expect(m.von).not.toHaveBeenCalled()
    m.nutzer.mockResolvedValue({ id: "u-1", email: "lea@web.de" })
    m.einzeln = { data: null, error: null }
    expect(await einMitglied("u-9")).toBeNull()
  })
})
