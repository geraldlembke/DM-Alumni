import { istGesperrt, zaehle, zaehlerSchluessel } from "./rate-limit"

const rpc = vi.hoisted(() => vi.fn())
vi.mock("server-only", () => ({}))
vi.mock("@/lib/supabase/admin", () => ({ createAdminClient: () => ({ rpc }) }))

const grenze = { art: "anmeldung", grenze: 5, fensterSekunden: 900 }

describe("rate-limit", () => {
  beforeEach(() => rpc.mockReset())

  it("speichert nie die E-Mail selbst, nur einen Hash – unabhängig von Groß-/Kleinschreibung", () => {
    const a = zaehlerSchluessel("anmeldung", "Lea@Web.de ")
    expect(a).toBe(zaehlerSchluessel("anmeldung", "lea@web.de"))
    expect(a).toMatch(/^anmeldung:[0-9a-f]{64}$/)
    expect(a).not.toContain("lea")
  })

  it("erlaubt bis zur Grenze und sperrt danach (AC-8)", async () => {
    rpc.mockResolvedValueOnce({ data: [{ anzahl: 5, laeuft_ab_am: "x" }], error: null })
    expect((await zaehle(grenze, "lea@web.de")).erlaubt).toBe(true)
    rpc.mockResolvedValueOnce({ data: [{ anzahl: 6, laeuft_ab_am: "x" }], error: null })
    expect((await zaehle(grenze, "lea@web.de")).erlaubt).toBe(false)
    expect(rpc).toHaveBeenCalledWith("anmelde_zaehler_erhoehen", {
      p_schluessel: zaehlerSchluessel("anmeldung", "lea@web.de"),
      p_fenster_sekunden: 900,
    })
  })

  it("meldet gesperrt, sobald die Grenze erreicht ist, ohne zu zählen", async () => {
    rpc.mockResolvedValueOnce({ data: [{ anzahl: 5, laeuft_ab_am: "x" }], error: null })
    expect(await istGesperrt(grenze, "lea@web.de")).toBe(true)
    rpc.mockResolvedValueOnce({ data: [], error: null })
    expect(await istGesperrt(grenze, "lea@web.de")).toBe(false)
    expect(rpc).toHaveBeenLastCalledWith("anmelde_zaehler_lesen", { p_schluessel: zaehlerSchluessel("anmeldung", "lea@web.de") })
  })

  it("wirft, wenn die Datenbank nicht antwortet – die Aktion zeigt dann eine Fehlermeldung", async () => {
    rpc.mockResolvedValueOnce({ data: null, error: { message: "down" } })
    await expect(zaehle(grenze, "lea@web.de")).rejects.toThrow("Zähler nicht erreichbar")
  })
})
