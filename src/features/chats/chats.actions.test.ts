import {
  anfrageBeantworten,
  einzelchatOeffnen,
  gruppeBeitreten,
  chatHinweisBestaetigen,
  chatLoeschen,
  gruppeErstellen,
  gruppeLoeschen,
  gruppenbildEntfernen,
  gruppenbildSpeichern,
  gruppeVerlassen,
  nachrichtSenden,
  personMelden,
  type ChatZustand,
} from "./chats.actions"

const m = vi.hoisted(() => ({
  nutzer: vi.fn(),
  rpc: vi.fn(),
  mail: vi.fn(),
  profile: vi.fn(),
  einzeln: vi.fn(),
  anzahl: vi.fn(),
  upload: vi.fn(),
  remove: vi.fn(),
  aufbereiten: vi.fn(),
}))
const { KeinBild } = vi.hoisted(() => ({ KeinBild: class KeinBild extends Error {} }))

vi.mock("server-only", () => ({}))
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }))
vi.mock("next/navigation", () => ({
  redirect: (ziel: string) => {
    throw new Error(`REDIRECT:${ziel}`)
  },
}))
vi.mock("@/lib/supabase/nutzer", () => ({ angemeldeterNutzer: m.nutzer }))
vi.mock("@/lib/mail", () => ({ mailSenden: m.mail }))
vi.mock("@/lib/bild", () => ({ KeinBild, gruppenbildAufbereiten: m.aufbereiten }))
vi.mock("@/lib/supabase/profilfoto", () => ({ GRUPPENBILD_BUCKET: "gruppenbilder" }))
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    rpc: m.rpc,
    from: (tabelle: string) => {
      const kette: Record<string, unknown> = {}
      kette.select = () => kette
      kette.in = m.profile
      kette.eq = () => kette
      kette.maybeSingle = () => m.einzeln(tabelle)
      kette.then = (fertig: (w: unknown) => unknown) => Promise.resolve(m.anzahl(tabelle)).then(fertig)
      return kette
    },
    storage: { from: () => ({ upload: m.upload, remove: m.remove }) },
  }),
}))

const leer: ChatZustand = { status: "leer" }
const CHAT = "0b3c7a8e-1111-4222-8333-944455556666"
const LISA = "1b3c7a8e-1111-4222-8333-944455556666"
const CLIENT = "2b3c7a8e-1111-4222-8333-944455556666"

function formular(werte: Record<string, string>) {
  const fd = new FormData()
  for (const [k, v] of Object.entries(werte)) fd.append(k, v)
  return fd
}

beforeEach(() => {
  Object.values(m).forEach((f) => f.mockReset())
  m.nutzer.mockResolvedValue({ id: "u-1", email: "lea@web.de" })
  m.mail.mockResolvedValue("nur_protokolliert")
  m.einzeln.mockResolvedValue({ data: { id: CHAT } })
  m.anzahl.mockResolvedValue({ count: 3 })
  m.upload.mockResolvedValue({ error: null })
  m.remove.mockResolvedValue({ error: null })
  m.aufbereiten.mockResolvedValue(Buffer.from("webp"))
})

function mitBild(werte: Record<string, string> = {}, typ = "image/jpeg") {
  const fd = formular(werte)
  fd.append("bild", new Blob(["bild"], { type: typ }), "foto.jpg")
  return fd
}

/** Answers per database function, so one test can script a whole sequence. */
function rpcAntworten(antworten: Record<string, unknown>) {
  m.rpc.mockImplementation(async (name: string) => antworten[name] ?? { data: null, error: null })
}

describe("Gruppenbild (AC-27, AC-28, AC-30, EC-14)", () => {
  it("lädt das aufbereitete Bild in den Ordner der Gruppe und löscht das alte", async () => {
    rpcAntworten({ gruppenbild_setzen: { data: `${CHAT}/alt.webp`, error: null } })
    const z = await gruppenbildSpeichern(CHAT, leer, mitBild({ x: "10", y: "0", breite: "1600", hoehe: "900" }))
    expect(z).toEqual({ status: "erfolg", meldung: "Gruppenbild gespeichert." })
    expect(m.aufbereiten).toHaveBeenCalledWith(expect.any(ArrayBuffer), { x: 10, y: 0, breite: 1600, hoehe: 900 })
    const [pfad, , optionen] = m.upload.mock.calls[0]!
    expect(pfad).toMatch(new RegExp(`^${CHAT}/[0-9a-f-]{36}\\.webp$`))
    expect(optionen).toMatchObject({ contentType: "image/webp" })
    expect(m.rpc).toHaveBeenCalledWith("gruppenbild_setzen", { p_chat: CHAT, p_pfad: pfad })
    expect(m.remove).toHaveBeenCalledWith([`${CHAT}/alt.webp`])
  })

  it("lehnt falsche Dateien ab und lässt das bisherige Bild in Ruhe (EC-14)", async () => {
    expect((await gruppenbildSpeichern(CHAT, leer, mitBild({}, "application/pdf"))).feldFehler?.bild).toMatch(/JPG, PNG oder WebP/)
    m.aufbereiten.mockRejectedValue(new KeinBild("nein"))
    expect((await gruppenbildSpeichern(CHAT, leer, mitBild())).feldFehler?.bild).toMatch(/JPG, PNG oder WebP/)
    expect(m.upload).not.toHaveBeenCalled()
    expect(m.rpc).not.toHaveBeenCalled()
  })

  it("räumt die neue Datei wieder weg, wenn Nicht-Verwalter es versuchen", async () => {
    rpcAntworten({ gruppenbild_setzen: { data: null, error: { message: "nicht_erlaubt", code: "42501" } } })
    const z = await gruppenbildSpeichern(CHAT, leer, mitBild())
    expect(z).toEqual({ status: "fehler", meldung: "Das geht hier leider nicht." })
    const [pfad] = m.upload.mock.calls[0]!
    expect(m.remove).toHaveBeenCalledWith([pfad])
  })

  it("entfernt das Bild samt Datei", async () => {
    rpcAntworten({ gruppenbild_setzen: { data: `${CHAT}/alt.webp`, error: null } })
    expect((await gruppenbildEntfernen(CHAT)).status).toBe("erfolg")
    expect(m.rpc).toHaveBeenCalledWith("gruppenbild_setzen", { p_chat: CHAT, p_pfad: null })
    expect(m.remove).toHaveBeenCalledWith([`${CHAT}/alt.webp`])
  })

  it("erstellt eine Gruppe mit Bild und meldet, wenn nur das Bild scheitert", async () => {
    const gruppe = { name: "MMK 2023", beschreibung: "", kategorie: "studium", sichtbarkeit: "offen" }
    rpcAntworten({ gruppe_erstellen: { data: CHAT, error: null } })
    await expect(gruppeErstellen(leer, mitBild(gruppe))).rejects.toThrow(`REDIRECT:/dashboard/gruppenchats/${CHAT}`)
    expect(m.upload).toHaveBeenCalled()
    m.upload.mockResolvedValue({ error: { message: "kaputt" } })
    vi.spyOn(console, "error").mockImplementation(() => {})
    await expect(gruppeErstellen(leer, mitBild(gruppe))).rejects.toThrow("hinweis=bild-fehlgeschlagen")
    m.rpc.mockClear()
    expect((await gruppeErstellen(leer, mitBild(gruppe, "application/pdf"))).feldFehler?.bild).toBeDefined()
    expect(m.rpc).not.toHaveBeenCalled()
  })
})

describe("Gruppe löschen (AC-26, AC-30, EC-12, EC-13)", () => {
  it("löscht erst das Bild, dann die Gruppe, und führt zur Übersicht", async () => {
    rpcAntworten({ gruppenbild_setzen: { data: `${CHAT}/b.webp`, error: null }, gruppe_loeschen: { data: null, error: null } })
    await expect(gruppeLoeschen(CHAT)).rejects.toThrow("REDIRECT:/dashboard/gruppenchats?hinweis=gruppe-geloescht")
    expect(m.remove).toHaveBeenCalledWith([`${CHAT}/b.webp`])
    expect(m.rpc.mock.calls.map((c) => c[0])).toEqual(["gruppenbild_setzen", "gruppe_loeschen"])
  })

  it("lehnt Nicht-Verwalter ab und endet still, wenn die Gruppe schon weg ist", async () => {
    rpcAntworten({
      gruppenbild_setzen: { data: null, error: { message: "nicht_erlaubt" } },
      gruppe_loeschen: { data: null, error: { message: "nicht_erlaubt", code: "42501" } },
    })
    expect(await gruppeLoeschen(CHAT)).toEqual({ status: "fehler", meldung: "Das geht hier leider nicht." })
    expect(m.remove).not.toHaveBeenCalled()
    rpcAntworten({ gruppenbild_setzen: { data: null, error: { message: "nicht_erlaubt" } }, gruppe_loeschen: { data: null, error: null } })
    await expect(gruppeLoeschen(CHAT)).rejects.toThrow("hinweis=gruppe-geloescht")
    expect(await gruppeLoeschen("keine-id")).toMatchObject({ status: "fehler" })
  })

  it("sagt beim Senden, dass es die Gruppe nicht mehr gibt (EC-12)", async () => {
    m.rpc.mockResolvedValue({ data: null, error: { message: "nicht_erlaubt", code: "42501" } })
    m.einzeln.mockResolvedValue({ data: null })
    expect(await nachrichtSenden({ chatId: CHAT, text: "Hi", clientId: CLIENT })).toEqual({ status: "fehler", meldung: "Diese Gruppe gibt es nicht mehr.", weg: true })
  })

  it("nimmt beim Verlassen als Letzte:r das Bild mit", async () => {
    m.anzahl.mockResolvedValue({ count: 1 })
    rpcAntworten({ gruppenbild_setzen: { data: `${CHAT}/b.webp`, error: null } })
    await expect(gruppeVerlassen(CHAT)).rejects.toThrow("REDIRECT:/dashboard/gruppenchats")
    expect(m.remove).toHaveBeenCalledWith([`${CHAT}/b.webp`])
    m.remove.mockClear()
    m.anzahl.mockResolvedValue({ count: 4 })
    await expect(gruppeVerlassen(CHAT)).rejects.toThrow("REDIRECT:")
    expect(m.remove).not.toHaveBeenCalled()
  })
})

describe("nachrichtSenden", () => {
  it("schickt Ausgeloggte zur Anmeldung", async () => {
    m.nutzer.mockResolvedValue(null)
    await expect(nachrichtSenden({ chatId: CHAT, text: "Hi", clientId: CLIENT })).rejects.toThrow("REDIRECT:/anmelden")
  })

  it("sendet nichts Leeres oder zu Langes (AC-9)", async () => {
    expect(await nachrichtSenden({ chatId: CHAT, text: "  ", clientId: CLIENT })).toEqual({ status: "fehler", meldung: "Schreib erst etwas, bevor du sendest." })
    expect((await nachrichtSenden({ chatId: CHAT, text: "x".repeat(2001), clientId: CLIENT })).status).toBe("fehler")
    expect(m.rpc).not.toHaveBeenCalled()
  })

  it("schickt Text und Client-ID an die Datenbank und gibt die Nachricht zurück (AC-3, EC-2)", async () => {
    const nachricht = { id: 1, chat_id: CHAT, absender_id: "u-1", text: "Hallo", client_id: CLIENT, erstellt_am: "2026-11-16T10:00:00Z" }
    m.rpc.mockResolvedValue({ data: [nachricht], error: null })
    expect(await nachrichtSenden({ chatId: CHAT, text: " Hallo ", clientId: CLIENT })).toEqual({ status: "gesendet", nachricht })
    expect(m.rpc).toHaveBeenCalledWith("nachricht_senden", { p_chat: CHAT, p_text: "Hallo", p_client_id: CLIENT })
  })

  it("meldet verständlich, wenn man nicht im Chat ist (AC-8) oder das Netz weg ist (EC-1)", async () => {
    m.rpc.mockResolvedValue({ data: null, error: { message: "nicht_erlaubt", code: "42501" } })
    expect(await nachrichtSenden({ chatId: CHAT, text: "Hi", clientId: CLIENT })).toEqual({ status: "fehler", meldung: "Das geht hier leider nicht." })
    m.rpc.mockRejectedValue(new Error("netz weg"))
    vi.spyOn(console, "error").mockImplementation(() => {})
    expect((await nachrichtSenden({ chatId: CHAT, text: "Hi", clientId: CLIENT })).status).toBe("fehler")
  })
})

describe("Einzelchat und Gruppen", () => {
  it("öffnet den Einzelchat mit einem Mitglied (AC-5)", async () => {
    m.rpc.mockResolvedValue({ data: CHAT, error: null })
    await expect(einzelchatOeffnen(LISA)).rejects.toThrow(`REDIRECT:/dashboard/chats/${CHAT}`)
    expect(m.rpc).toHaveBeenCalledWith("einzelchat_oeffnen", { p_mit: LISA })
  })

  it("verlangt ein vollständiges Profil", async () => {
    m.rpc.mockResolvedValue({ data: null, error: { message: "profil_unvollstaendig" } })
    expect((await einzelchatOeffnen(LISA)).meldung).toMatch(/Leg zuerst dein Profil an/)
  })

  it("prüft die Gruppe und öffnet sie nach dem Erstellen (AC-16)", async () => {
    const falsch = await gruppeErstellen(leer, formular({ name: "ab", beschreibung: "", kategorie: "", sichtbarkeit: "offen" }))
    expect(Object.keys(falsch.feldFehler ?? {})).toEqual(["name", "kategorie"])
    m.rpc.mockResolvedValue({ data: CHAT, error: null })
    await expect(gruppeErstellen(leer, formular({ name: "Freelance Talk", beschreibung: "", kategorie: "karriere", sichtbarkeit: "privat" }))).rejects.toThrow(
      `REDIRECT:/dashboard/gruppenchats/${CHAT}`
    )
    expect(m.rpc).toHaveBeenCalledWith("gruppe_erstellen", { p_name: "Freelance Talk", p_beschreibung: "", p_kategorie: "karriere", p_sichtbarkeit: "privat" })
  })

  it("meldet einen schon vergebenen Namen am Feld (EC-9)", async () => {
    m.rpc.mockResolvedValue({ data: null, error: { code: "23505", message: "duplicate key" } })
    const z = await gruppeErstellen(leer, formular({ name: "Freelance Talk", beschreibung: "", kategorie: "karriere", sichtbarkeit: "offen" }))
    expect(z.feldFehler).toEqual({ name: "Diesen Namen gibt es schon." })
  })

  it("lässt in offene Gruppen sofort hinein und fragt bei privaten an (AC-19, AC-20)", async () => {
    m.rpc.mockResolvedValue({ data: "dabei", error: null })
    await expect(gruppeBeitreten(CHAT)).rejects.toThrow(`REDIRECT:/dashboard/gruppenchats/${CHAT}`)
    m.rpc.mockResolvedValue({ data: "angefragt", error: null })
    expect(await gruppeBeitreten(CHAT)).toMatchObject({ status: "erfolg", meldung: expect.stringContaining("Anfrage") })
  })

  it("leitet Anfragen an die Datenbank weiter, die Verwalter prüft (AC-20)", async () => {
    m.rpc.mockResolvedValue({ data: null, error: { message: "nicht_erlaubt" } })
    expect(await anfrageBeantworten(CHAT, LISA, true)).toEqual({ status: "fehler", meldung: "Das geht hier leider nicht." })
    expect(m.rpc).toHaveBeenCalledWith("anfrage_beantworten", { p_chat: CHAT, p_profil: LISA, p_annehmen: true })
  })
})

describe("personMelden", () => {
  it("speichert die Meldung und mailt sie an die Moderation (AC-23)", async () => {
    vi.stubEnv("MODERATION_EMAIL", "mod@example.org")
    m.rpc.mockResolvedValue({ data: "m-1", error: null })
    m.profile.mockResolvedValue({ data: [{ id: LISA, vorname: "Lisa", nachname: "Müller" }, { id: "u-1", vorname: "Lea", nachname: "Weber" }] })
    const z = await personMelden(leer, formular({ chatId: CHAT, gemeldetId: LISA, grund: "Schickt mir dauernd Werbung." }))
    expect(z).toEqual({ status: "erfolg", meldung: "Danke, wir schauen uns das an." })
    expect(m.rpc).toHaveBeenCalledWith("person_melden", { p_chat: CHAT, p_gemeldet: LISA, p_grund: "Schickt mir dauernd Werbung." })
    const mail = m.mail.mock.calls[0]![0]
    expect(mail.an).toBe("mod@example.org")
    expect(mail.betreff).not.toMatch(/Lea|Lisa/)
    expect(mail.text).toContain("Gemeldet: Lisa Müller")
    expect(mail.text).toContain("Schickt mir dauernd Werbung.")
    vi.unstubAllEnvs()
  })

  it("bestätigt auch, wenn die Mail scheitert – die Meldung ist gespeichert", async () => {
    m.rpc.mockResolvedValue({ data: "m-1", error: null })
    m.profile.mockResolvedValue({ data: [] })
    m.mail.mockRejectedValue(new Error("Brevo weg"))
    vi.spyOn(console, "error").mockImplementation(() => {})
    expect((await personMelden(leer, formular({ chatId: CHAT, gemeldetId: LISA, grund: "Schickt mir dauernd Werbung." }))).status).toBe("erfolg")
  })

  it("verlangt einen Grund", async () => {
    expect((await personMelden(leer, formular({ chatId: CHAT, gemeldetId: LISA, grund: "doof" }))).feldFehler).toHaveProperty("grund")
    expect(m.rpc).not.toHaveBeenCalled()
  })
})

describe("chatLoeschen (AC-32)", () => {
  it("löscht den Einzelchat für mich und führt zur Chatliste", async () => {
    m.rpc.mockResolvedValue({ data: null, error: null })
    await expect(chatLoeschen(CHAT)).rejects.toThrow("REDIRECT:/dashboard/chats?hinweis=chat-geloescht")
    expect(m.rpc).toHaveBeenCalledWith("chat_loeschen", { p_chat: CHAT })
  })

  it("meldet verständlich, wenn es nicht geht, und prüft die ID vorher", async () => {
    m.rpc.mockResolvedValue({ data: null, error: { message: "nicht_erlaubt", code: "42501" } })
    expect(await chatLoeschen(CHAT)).toEqual({ status: "fehler", meldung: "Das geht hier leider nicht." })
    m.rpc.mockClear()
    expect((await chatLoeschen("keine-id")).status).toBe("fehler")
    expect(m.rpc).not.toHaveBeenCalled()
  })

  it("schickt Ausgeloggte zur Anmeldung", async () => {
    m.nutzer.mockResolvedValue(null)
    await expect(chatLoeschen(CHAT)).rejects.toThrow("REDIRECT:/anmelden")
  })
})

describe("Chat-Hinweis (AC-36, AC-37, EC-19, EC-20)", () => {
  it("speichert die Bestätigung über die Datenbankfunktion", async () => {
    m.rpc.mockResolvedValue({ data: null, error: null })
    expect(await chatHinweisBestaetigen()).toEqual({ status: "erfolg" })
    expect(m.rpc).toHaveBeenCalledWith("chat_hinweis_bestaetigen")
  })

  it("meldet, wenn das Speichern scheitert", async () => {
    m.rpc.mockResolvedValue({ data: null, error: { message: "kaputt" } })
    vi.spyOn(console, "error").mockImplementation(() => {})
    expect(await chatHinweisBestaetigen()).toEqual({ status: "fehler", meldung: "Das hat nicht geklappt. Bitte versuch es noch einmal." })
  })

  it("schickt „Nachricht schreiben“ ohne Bestätigung erst zum Hinweis, mit der Person im Gepäck", async () => {
    m.rpc.mockResolvedValue({ data: null, error: { message: "chat_hinweis_fehlt", code: "42501" } })
    await expect(einzelchatOeffnen(LISA)).rejects.toThrow(`REDIRECT:/dashboard/chats?mit=${LISA}`)
  })
})
