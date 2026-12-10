import { fotosSignieren, kopfzeilenProfil } from "./profilfoto"

const maybeSingle = vi.hoisted(() => vi.fn())
const createSignedUrl = vi.hoisted(() => vi.fn())
const createSignedUrls = vi.hoisted(() => vi.fn())
vi.mock("server-only", () => ({}))
vi.mock("./server", () => ({
  createClient: async () => ({
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle }) }) }),
    storage: { from: () => ({ createSignedUrl, createSignedUrls }) },
  }),
}))

describe("kopfzeilenProfil (PROJ-3 EC-2)", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    createSignedUrl.mockResolvedValue({ data: null })
  })

  it("bildet höchstens zwei Initialen aus Vor- und Nachname, in Großbuchstaben", async () => {
    maybeSingle.mockResolvedValue({ data: { vorname: " lea-marie ", nachname: "von Wolkenstein-Trostburg", foto_pfad: null } })
    expect(await kopfzeilenProfil("u-1", "lea@web.de")).toEqual({ initialen: "LV", fotoAdresse: null })
  })

  it("nimmt den ersten Buchstaben der E-Mail, wenn kein Name gepflegt ist", async () => {
    maybeSingle.mockResolvedValue({ data: { vorname: null, nachname: "  ", foto_pfad: null } })
    expect((await kopfzeilenProfil("u-1", "max@web.de")).initialen).toBe("M")
  })

  it("zeigt ein Fragezeichen, wenn weder Name noch E-Mail da sind", async () => {
    maybeSingle.mockResolvedValue({ data: null })
    expect((await kopfzeilenProfil("u-1", "")).initialen).toBe("?")
  })

  it("liefert die signierte Foto-Adresse, wenn ein Foto hinterlegt ist", async () => {
    maybeSingle.mockResolvedValue({ data: { vorname: "Lea", nachname: "Kurz", foto_pfad: "u-1/foto.webp" } })
    createSignedUrl.mockResolvedValue({ data: { signedUrl: "https://x/signed" } })
    expect(await kopfzeilenProfil("u-1", "lea@web.de")).toEqual({ initialen: "LK", fotoAdresse: "https://x/signed" })
    expect(createSignedUrl).toHaveBeenCalledWith("u-1/foto.webp", 3600)
  })
})

describe("fotosSignieren", () => {
  beforeEach(() => vi.clearAllMocks())

  it("fragt ohne echte Pfade gar nicht beim Speicher an", async () => {
    expect((await fotosSignieren([null, null])).size).toBe(0)
    expect(createSignedUrls).not.toHaveBeenCalled()
  })

  it("signiert jeden Pfad nur einmal und lässt fehlgeschlagene weg", async () => {
    createSignedUrls.mockResolvedValue({
      data: [
        { path: "a.webp", signedUrl: "https://x/a" },
        { path: "b.webp", signedUrl: null },
      ],
    })
    const ergebnis = await fotosSignieren(["a.webp", null, "a.webp", "b.webp"])
    expect(createSignedUrls).toHaveBeenCalledWith(["a.webp", "b.webp"], 3600)
    expect([...ergebnis]).toEqual([["a.webp", "https://x/a"]])
  })
})
