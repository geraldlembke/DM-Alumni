import { chatHinweisBestaetigt, chatKennzahlen, chatMitNachrichten, gruppeExistiert, gruppenUebersicht, gruppenVerwaltung, meineChats, mitgliederSuchen } from "./chats.data"

const m = vi.hoisted(() => ({
  nutzer: vi.fn(),
  rpc: vi.fn(),
  tabellen: {} as Record<string, unknown>,
  or: vi.fn(),
  eq: vi.fn(),
  fotos: vi.fn(),
}))

vi.mock("server-only", () => ({}))
vi.mock("@/lib/supabase/nutzer", () => ({ angemeldeterNutzer: m.nutzer }))
vi.mock("@/lib/supabase/profilfoto", () => ({ fotosSignieren: m.fotos, GRUPPENBILD_BUCKET: "gruppenbilder" }))

// A chainable stand-in for the query builder: every call returns itself, awaiting it yields the table's answer.
function abfrage(tabelle: string) {
  const antwort = () => m.tabellen[tabelle] ?? { data: [], error: null }
  const kette: Record<string, unknown> = {}
  for (const name of ["select", "in", "order", "limit", "lt", "neq"]) kette[name] = () => kette
  kette.eq = (...args: unknown[]) => {
    m.eq(tabelle, ...args)
    return kette
  }
  kette.or = (...args: unknown[]) => {
    m.or(...args)
    return kette
  }
  kette.maybeSingle = async () => antwort()
  kette.then = (fertig: (wert: unknown) => unknown) => Promise.resolve(antwort()).then(fertig)
  return kette
}
vi.mock("@/lib/supabase/server", () => ({ createClient: async () => ({ rpc: m.rpc, from: abfrage }) }))

beforeEach(() => {
  m.nutzer.mockReset().mockResolvedValue({ id: "u-1", email: "lea@web.de" })
  m.rpc.mockReset()
  m.or.mockReset()
  m.eq.mockReset()
  m.fotos.mockReset().mockImplementation(async (pfade: (string | null)[], bucket = "profilfotos") => new Map(pfade.filter(Boolean).map((p) => [p, bucket === "profilfotos" ? `https://signiert/${p}` : `https://signiert/${bucket}/${p}`])))
  m.tabellen = {}
})

describe("meineChats", () => {
  it("liefert die Liste mit Namen, signierten Fotos und eigener letzter Nachricht (AC-1, AC-12)", async () => {
    m.rpc.mockResolvedValue({
      data: [
        { id: "c1", art: "einzel", name: "Lisa Müller", partner_id: "u-2", foto_pfad: "u-2/a.webp", letzte_nachricht: "Hi", letzte_nachricht_am: "2026-11-16T10:00:00Z", letzter_absender: "u-1", ungelesen: false, stumm: false },
        { id: "c2", art: "einzel", name: null, partner_id: null, foto_pfad: null, letzte_nachricht: "Tschüss", letzte_nachricht_am: null, letzter_absender: null, ungelesen: true, stumm: false },
      ],
      error: null,
    })
    const liste = await meineChats()
    expect(m.rpc).toHaveBeenCalledWith("meine_chats")
    expect(liste[0]).toMatchObject({ name: "Lisa Müller", fotoAdresse: "https://signiert/u-2/a.webp", vonMir: true })
    expect(liste[1]).toMatchObject({ name: "Ehemaliges Mitglied", vonMir: false, ungelesen: true })
  })
})

describe("chatMitNachrichten", () => {
  it("liefert nichts für Chats, die die Zugriffsregel verbirgt (AC-8)", async () => {
    m.tabellen.chats = { data: null, error: null }
    expect(await chatMitNachrichten("fremd")).toBeNull()
  })

  it("liefert die neuesten 50 in Lesereihenfolge und merkt, ob es ältere gibt (AC-2)", async () => {
    m.tabellen.chats = { data: { id: "c1", art: "einzel", name: null, kategorie: null, beschreibung: null }, error: null }
    m.tabellen.chat_teilnahmen = { data: [{ profil_id: "u-1", rolle: "mitglied", status: "dabei", stumm: true }, { profil_id: "u-2", rolle: "mitglied", status: "dabei", stumm: false }] }
    m.tabellen.profile_fuer_mitglieder = { data: [{ id: "u-2", vorname: "Lisa", nachname: "Müller", foto_pfad: null }] }
    m.tabellen.nachrichten = { data: Array.from({ length: 51 }, (_, i) => ({ id: 100 - i, text: `n${100 - i}` })), error: null }
    const chat = await chatMitNachrichten("c1")
    expect(chat).toMatchObject({ name: "Lisa Müller", partner: { id: "u-2" }, stumm: true, weitereAeltere: true })
    expect(chat!.nachrichten).toHaveLength(50)
    expect(chat!.nachrichten[0]!.id).toBe(51)
    expect(chat!.nachrichten.at(-1)!.id).toBe(100)
  })
})

describe("Gruppen-Erweiterung (AC-25, AC-27, EC-12)", () => {
  it("zeigt in der Chatliste bei Gruppen das Gruppenbild aus dem eigenen Speicherbereich", async () => {
    m.rpc.mockResolvedValue({
      data: [{ id: "g1", art: "gruppe", name: "MMK 2023", partner_id: null, foto_pfad: null, letzte_nachricht: null, letzte_nachricht_am: null, letzter_absender: null, ungelesen: false, stumm: false, bild_pfad: "g1/b.webp" }],
      error: null,
    })
    expect((await meineChats())[0]!.fotoAdresse).toBe("https://signiert/gruppenbilder/g1/b.webp")
  })

  it("liefert Gruppenbild und Teilnehmende, Verwalter zuerst, dann nach Namen", async () => {
    m.tabellen.chats = { data: { id: "g1", art: "gruppe", name: "MMK 2023", kategorie: "studium", beschreibung: null, bild_pfad: "g1/b.webp" }, error: null }
    m.tabellen.chat_teilnahmen = {
      data: [
        { profil_id: "u-1", rolle: "mitglied", status: "dabei", stumm: false },
        { profil_id: "u-2", rolle: "mitglied", status: "dabei", stumm: false },
        { profil_id: "u-3", rolle: "verwalter", status: "dabei", stumm: false },
        { profil_id: "u-4", rolle: "mitglied", status: "angefragt", stumm: false },
      ],
    }
    m.tabellen.profile_fuer_mitglieder = {
      data: [
        { id: "u-1", vorname: "Zoe", nachname: "Abel", foto_pfad: null },
        { id: "u-2", vorname: "Anna", nachname: "Berg", foto_pfad: null },
        { id: "u-3", vorname: "Tom", nachname: "Kurz", foto_pfad: null },
      ],
    }
    m.tabellen.nachrichten = { data: [], error: null }
    const chat = await chatMitNachrichten("g1")
    expect(chat!.bildAdresse).toBe("https://signiert/gruppenbilder/g1/b.webp")
    expect(chat!.teilnehmer.map((t) => [t.name, t.verwalter])).toEqual([["Tom Kurz", true], ["Anna Berg", false], ["Zoe Abel", false]])
  })

  it("signiert die Bilder der Übersicht und erkennt gelöschte Gruppen", async () => {
    m.tabellen.gruppen_uebersicht = { data: [{ id: "g1", name: "MMK", beschreibung: null, kategorie: "studium", sichtbarkeit: "offen", mitglieder: 3, mein_status: "keiner", bild_pfad: "g1/b.webp" }], error: null }
    expect((await gruppenUebersicht())[0]!.bildAdresse).toBe("https://signiert/gruppenbilder/g1/b.webp")
    expect(await gruppeExistiert("g1")).toBe(true)
    m.tabellen.gruppen_uebersicht = { data: null, error: null }
    expect(await gruppeExistiert("weg")).toBe(false)
  })

  it("liefert in der Verwaltung nur Anfragen", async () => {
    m.tabellen.chat_teilnahmen = { data: [{ profil_id: "u-4", beigetreten_am: "2026-11-17" }] }
    m.tabellen.profile_fuer_mitglieder = { data: [{ id: "u-4", vorname: "Mia", nachname: "Lang", foto_pfad: null }] }
    expect(await gruppenVerwaltung("g1")).toEqual({ anfragen: [{ id: "u-4", name: "Mia Lang", fotoAdresse: null }] })
    expect(m.eq).toHaveBeenCalledWith("chat_teilnahmen", "status", "angefragt")
  })
})

describe("mitgliederSuchen", () => {
  it("sucht ab zwei Zeichen und lässt nur harmlose Zeichen in den Filter (AC-15)", async () => {
    expect(await mitgliederSuchen("l")).toEqual([])
    m.tabellen.profile_fuer_mitglieder = { data: [{ id: "u-2", vorname: "Lisa", nachname: "Müller", foto_pfad: null }] }
    const treffer = await mitgliederSuchen("Li,sa)")
    expect(m.or).toHaveBeenCalledWith("vorname.ilike.%Lisa%,nachname.ilike.%Lisa%")
    expect(treffer).toEqual([{ id: "u-2", name: "Lisa Müller", fotoAdresse: null }])
  })

  it("findet mit vollem Namen: jedes Wort in Vor- oder Nachname (BUG-4)", async () => {
    await mitgliederSuchen("  Lisa   Müller ")
    expect(m.or).toHaveBeenCalledTimes(2)
    expect(m.or).toHaveBeenNthCalledWith(1, "vorname.ilike.%Lisa%,nachname.ilike.%Lisa%")
    expect(m.or).toHaveBeenNthCalledWith(2, "vorname.ilike.%Müller%,nachname.ilike.%Müller%")
  })

  it("findet Namen mit Apostroph, egal ob ' oder ’ gespeichert ist (BUG-4)", async () => {
    await mitgliederSuchen("D'Angelo")
    // `_` matches exactly one character in ILIKE and has no meaning in the PostgREST filter syntax.
    expect(m.or).toHaveBeenCalledWith("vorname.ilike.%D_Angelo%,nachname.ilike.%D_Angelo%")
    m.or.mockReset()
    await mitgliederSuchen("d’angelo")
    expect(m.or).toHaveBeenCalledWith("vorname.ilike.%d_angelo%,nachname.ilike.%d_angelo%")
  })

  it("lässt keine Filter-Syntax oder Platzhalter durch (BUG-4)", async () => {
    await mitgliederSuchen('Li"sa*,id.eq.x)% _ \' -')
    const filter = m.or.mock.calls.map(([f]) => f as string)
    expect(filter).toEqual(["vorname.ilike.%Lisaideqx%,nachname.ilike.%Lisaideqx%"])
  })
})

describe("chatKennzahlen", () => {
  it("zählt aktive Chats der letzten 30 Tage, eigene Gruppen und Mitglieder (PROJ-5 AC-10)", async () => {
    const jetzt = new Date().toISOString()
    m.rpc.mockResolvedValue({
      data: [
        { id: "a", art: "einzel", letzte_nachricht_am: jetzt },
        { id: "b", art: "gruppe", letzte_nachricht_am: "2020-01-01T00:00:00Z" },
        { id: "c", art: "gruppe", letzte_nachricht_am: null },
      ],
      error: null,
    })
    m.tabellen.profile_fuer_mitglieder = { count: 248 }
    expect(await chatKennzahlen()).toEqual({ aktiveChats: 1, gruppenchats: 2, mitglieder: 248 })
  })

  it("wirft, wenn die Mitglieder nicht gezählt werden können – keine 0 (PROJ-5 AC-18, BUG-7)", async () => {
    m.rpc.mockResolvedValue({ data: [], error: null })
    m.tabellen.profile_fuer_mitglieder = { count: null, error: { message: "netzwerk weg" } }
    await expect(chatKennzahlen()).rejects.toThrow()
  })
})

describe("chatHinweisBestaetigt (AC-35, AC-36)", () => {
  it("liest den Zeitpunkt aus dem eigenen Profil", async () => {
    m.tabellen.profiles = { data: { chat_hinweis_bestaetigt_am: "2026-11-17T10:00:00Z" }, error: null }
    expect(await chatHinweisBestaetigt()).toBe(true)
    expect(m.eq).toHaveBeenCalledWith("profiles", "id", "u-1")
    m.tabellen.profiles = { data: { chat_hinweis_bestaetigt_am: null }, error: null }
    expect(await chatHinweisBestaetigt()).toBe(false)
    m.nutzer.mockResolvedValue(null)
    expect(await chatHinweisBestaetigt()).toBe(false)
  })
})
