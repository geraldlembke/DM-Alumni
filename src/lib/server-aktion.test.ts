import { abgesichert, sicherAufrufen, VERBINDUNGSFEHLER } from "./server-aktion"

type Zustand = { status: "leer" | "erfolg" | "fehler"; meldung?: string; email?: string }

// PROJ-2 BUG-9, PROJ-4 BUG-3, PROJ-9 BUG-3: a Server Action that fails in transit rejects.
describe("abgesichert (für useActionState)", () => {
  it("reicht das Ergebnis der Action unverändert durch", async () => {
    const aktion = vi.fn(async (_v: Zustand, _d: FormData): Promise<Zustand> => ({ status: "erfolg", meldung: "Gespeichert." }))
    const daten = new FormData()
    expect(await abgesichert(aktion)({ status: "leer" }, daten)).toEqual({ status: "erfolg", meldung: "Gespeichert." })
    expect(aktion).toHaveBeenCalledWith({ status: "leer" }, daten)
  })

  it("macht aus einem Netzfehler einen Fehlerzustand und behält den bisherigen Zustand", async () => {
    const aktion = async (): Promise<Zustand> => {
      throw new TypeError("Failed to fetch")
    }
    expect(await abgesichert(aktion)({ status: "fehler", email: "lea@web.de" })).toEqual({
      status: "fehler",
      meldung: VERBINDUNGSFEHLER,
      email: "lea@web.de",
    })
  })

  it("lässt redirect() und notFound() zu Next durch", async () => {
    const umleitung = Object.assign(new Error("NEXT_REDIRECT"), { digest: "NEXT_REDIRECT;replace;/anmelden;307;" })
    const aktion = async (): Promise<Zustand> => {
      throw umleitung
    }
    await expect(abgesichert(aktion)({ status: "leer" })).rejects.toBe(umleitung)
  })
})

describe("sicherAufrufen (direkter Aufruf)", () => {
  it("liefert bei einem Netzfehler einen Fehlerzustand mit verständlicher Meldung", async () => {
    const antwort = await sicherAufrufen<Zustand>(() => Promise.reject(new TypeError("Failed to fetch")))
    expect(antwort).toEqual({ status: "fehler", meldung: VERBINDUNGSFEHLER })
  })

  it("lässt notFound() zu Next durch", async () => {
    const nichtDa = Object.assign(new Error("NEXT_HTTP_ERROR_FALLBACK;404"), { digest: "NEXT_HTTP_ERROR_FALLBACK;404" })
    await expect(sicherAufrufen<Zustand>(() => Promise.reject(nichtDa))).rejects.toBe(nichtDa)
  })
})
