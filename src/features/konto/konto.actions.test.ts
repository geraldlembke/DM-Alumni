import {
  adresseBestaetigen,
  anmelden,
  bestaetigungErneutSenden,
  kontoLoeschenAktion,
  neuesPasswortSetzen,
  passwortVergessen,
  registrieren,
  type FormularZustand,
} from "./konto.actions"
import { MELDUNGEN } from "./konto.rules"

const m = vi.hoisted(() => ({
  auth: {
    signUp: vi.fn(),
    signInWithPassword: vi.fn(),
    resend: vi.fn(),
    resetPasswordForEmail: vi.fn(),
    verifyOtp: vi.fn(),
    updateUser: vi.fn(),
    signOut: vi.fn(),
  },
  zaehle: vi.fn(),
  istGesperrt: vi.fn(),
  aktuellerNutzer: vi.fn(),
  kontoLoeschen: vi.fn(),
  profil: vi.fn(),
  koepfe: {} as Record<string, string>,
}))

vi.mock("server-only", () => ({}))
vi.mock("next/headers", () => ({ headers: async () => new Headers(m.koepfe) }))
vi.mock("next/navigation", () => ({
  redirect: (ziel: string) => {
    throw new Error(`REDIRECT:${ziel}`)
  },
}))
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    auth: m.auth,
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: m.profil }) }) }),
  }),
}))
vi.mock("@/lib/rate-limit", () => ({ zaehle: m.zaehle, istGesperrt: m.istGesperrt }))
vi.mock("./konto.data", () => ({ aktuellerNutzer: m.aktuellerNutzer, kontoLoeschen: m.kontoLoeschen }))

const leer: FormularZustand = { status: "leer" }

function formular(felder: Record<string, string>) {
  const daten = new FormData()
  for (const [k, v] of Object.entries(felder)) daten.set(k, v)
  return daten
}

const registrierung = { email: "Lea@Web.de", passwort: "geheim123", nutzungsbedingungen: "on", "cf-turnstile-response": "tok" }
const anmeldung = { email: "lea@web.de", passwort: "geheim123", "cf-turnstile-response": "tok" }

beforeEach(() => {
  Object.values(m.auth).forEach((f) => f.mockReset().mockResolvedValue({ error: null }))
  m.zaehle.mockReset().mockResolvedValue({ erlaubt: true, anzahl: 1 })
  m.istGesperrt.mockReset().mockResolvedValue(false)
  m.aktuellerNutzer.mockReset()
  m.kontoLoeschen.mockReset().mockResolvedValue(undefined)
  m.profil.mockReset().mockResolvedValue({ data: { vorname: "Lea" } })
  // The hosting proxy appends the address it saw as the last entry.
  m.koepfe = { "x-forwarded-for": "203.0.113.7" }
})

describe("registrieren", () => {
  it("legt das Konto mit Bot-Token und Zustimmung an und meldet „Schau in dein Postfach“ (AC-1, AC-15)", async () => {
    const z = await registrieren(leer, formular(registrierung))
    expect(m.auth.signUp).toHaveBeenCalledWith({
      email: "lea@web.de",
      password: "geheim123",
      options: { captchaToken: "tok", data: { terms_accepted: true } },
    })
    expect(z).toEqual({ status: "erfolg", meldung: MELDUNGEN.registriert, email: "lea@web.de" })
  })

  it("zeigt bei schon vorhandener Adresse dieselbe Bestätigung (AC-10, EC-7)", async () => {
    m.auth.signUp.mockResolvedValue({ error: { code: "user_already_exists", status: 422 } })
    expect((await registrieren(leer, formular(registrierung))).meldung).toBe(MELDUNGEN.registriert)
  })

  it("meldet eine Adresse, die Supabase für ungültig hält, statt eine Mail zu versprechen (AC-3)", async () => {
    m.auth.signUp.mockResolvedValue({ error: { code: "email_address_invalid", status: 400 } })
    const z = await registrieren(leer, formular(registrierung))
    expect(z).toMatchObject({ status: "fehler", meldung: MELDUNGEN.emailUngueltig, feldFehler: { email: MELDUNGEN.emailUngueltig } })
  })

  it("lehnt zu kurze Passwörter und fehlende Zustimmung ab, ohne Supabase zu fragen (AC-16, AC-15)", async () => {
    const z = await registrieren(leer, formular({ ...registrierung, passwort: "kurz", nutzungsbedingungen: "" }))
    expect(z.status).toBe("fehler")
    expect(z.feldFehler).toMatchObject({
      passwort: "Dein Passwort braucht mindestens 8 Zeichen.",
      nutzungsbedingungen: "Bitte akzeptiere die Nutzungsbedingungen.",
    })
    expect(m.auth.signUp).not.toHaveBeenCalled()
  })

  it("nennt bei der IP-Grenze die längere Wartezeit (AC-9)", async () => {
    m.zaehle.mockResolvedValueOnce({ erlaubt: false, anzahl: 21 })
    const z = await anmelden(leer, formular(anmeldung))
    expect(z.meldung).toBe(MELDUNGEN.zuVieleIp)
    expect(m.auth.signInWithPassword).not.toHaveBeenCalled()
  })

  it("zählt pro IP und pro E-Mail und stoppt über der Grenze (AC-8, AC-9)", async () => {
    m.zaehle.mockResolvedValueOnce({ erlaubt: true, anzahl: 3 }).mockResolvedValueOnce({ erlaubt: false, anzahl: 6 })
    const z = await registrieren(leer, formular(registrierung))
    expect(m.zaehle).toHaveBeenNthCalledWith(1, expect.objectContaining({ art: "ip" }), "203.0.113.7")
    expect(m.zaehle).toHaveBeenNthCalledWith(2, expect.objectContaining({ art: "links" }), "lea@web.de")
    expect(z.meldung).toBe(MELDUNGEN.zuViele)
    expect(m.auth.signUp).not.toHaveBeenCalled()
  })

  it("zählt die vom eigenen Proxy angehängte IP, nicht einen vom Client vorangestellten Wert (BUG-3)", async () => {
    // The client sends "X-Forwarded-For: 198.51.100.42"; the proxy appends the real address.
    m.koepfe = { "x-forwarded-for": "198.51.100.42, 203.0.113.7" }
    await registrieren(leer, formular(registrierung))
    m.koepfe = { "x-forwarded-for": "198.51.100.43,203.0.113.7" }
    await registrieren(leer, formular(registrierung))
    expect(m.zaehle).toHaveBeenNthCalledWith(1, expect.objectContaining({ art: "ip" }), "203.0.113.7")
    expect(m.zaehle).toHaveBeenNthCalledWith(3, expect.objectContaining({ art: "ip" }), "203.0.113.7")
  })

  it("nimmt x-real-ip, wenn kein X-Forwarded-For da ist (BUG-3)", async () => {
    m.koepfe = { "x-real-ip": "203.0.113.9" }
    await registrieren(leer, formular(registrierung))
    expect(m.zaehle).toHaveBeenNthCalledWith(1, expect.objectContaining({ art: "ip" }), "203.0.113.9")
  })

  it("verlangt das Bot-Token (AC-11)", async () => {
    const z = await registrieren(leer, formular({ ...registrierung, "cf-turnstile-response": "" }))
    expect(z.status).toBe("fehler")
    expect(m.auth.signUp).not.toHaveBeenCalled()
  })

  it("zeigt eine verständliche Meldung, wenn der Dienst nicht antwortet (EC-3)", async () => {
    m.auth.signUp.mockRejectedValue(new Error("netz weg"))
    expect((await registrieren(leer, formular(registrierung))).meldung).toBe(MELDUNGEN.technisch)
  })
})

describe("anmelden", () => {
  it("meldet an und leitet zum geprüften Ziel weiter (AC-6)", async () => {
    await expect(anmelden(leer, formular({ ...anmeldung, weiter: "/dashboard/beitraege" }))).rejects.toThrow("REDIRECT:/dashboard/beitraege")
    await expect(anmelden(leer, formular({ ...anmeldung, weiter: "https://boese.de" }))).rejects.toThrow("REDIRECT:/dashboard")
    expect(m.auth.signInWithPassword).toHaveBeenCalledWith({ email: "lea@web.de", password: "geheim123", options: { captchaToken: "tok" } })
  })

  it("zeigt für falsches Passwort und unbekannte Adresse dieselbe Meldung und zählt den Fehlversuch (AC-10, AC-8)", async () => {
    m.auth.signInWithPassword.mockResolvedValue({ error: { code: "invalid_credentials", status: 400 } })
    const z = await anmelden(leer, formular(anmeldung))
    expect(z).toMatchObject({ status: "fehler", meldung: MELDUNGEN.falscheDaten, email: "lea@web.de" })
    expect(m.zaehle).toHaveBeenCalledWith(expect.objectContaining({ art: "anmeldung" }), "lea@web.de")
  })

  it("sperrt nach 5 Fehlversuchen, ohne Supabase zu fragen (AC-8)", async () => {
    m.istGesperrt.mockResolvedValue(true)
    expect((await anmelden(leer, formular(anmeldung))).meldung).toBe(MELDUNGEN.zuViele)
    expect(m.auth.signInWithPassword).not.toHaveBeenCalled()
  })

  it("bietet bei unbestätigter Adresse das erneute Senden an (AC-17)", async () => {
    m.auth.signInWithPassword.mockResolvedValue({ error: { code: "email_not_confirmed", status: 400 } })
    const z = await anmelden(leer, formular(anmeldung))
    expect(z).toMatchObject({ meldung: MELDUNGEN.nichtBestaetigt, nichtBestaetigt: true })
    expect(m.zaehle).not.toHaveBeenCalledWith(expect.objectContaining({ art: "anmeldung" }), expect.anything())
  })
})

describe("Link anfordern", () => {
  it("antwortet bei Passwort vergessen immer gleich (AC-10, AC-18)", async () => {
    const z = await passwortVergessen(leer, formular({ email: "wer@web.de", "cf-turnstile-response": "tok" }))
    expect(m.auth.resetPasswordForEmail).toHaveBeenCalledWith("wer@web.de", { captchaToken: "tok" })
    expect(z).toEqual({ status: "erfolg", meldung: MELDUNGEN.linkGesendet, email: "wer@web.de" })
  })

  it("schickt den Bestätigungslink erneut (AC-17)", async () => {
    await bestaetigungErneutSenden(leer, formular({ email: "lea@web.de", "cf-turnstile-response": "tok" }))
    expect(m.auth.resend).toHaveBeenCalledWith({ type: "signup", email: "lea@web.de", options: { captchaToken: "tok" } })
  })

  it("verrät über Supabases Mail-Grenze nicht, ob es das Konto gibt (AC-10, BUG-6)", async () => {
    const grenze = { error: { code: "over_email_send_rate_limit", status: 429 } }
    m.auth.resetPasswordForEmail.mockResolvedValue(grenze)
    m.auth.resend.mockResolvedValue(grenze)
    const eingabe = { email: "lea@web.de", "cf-turnstile-response": "tok" }
    const erwartet = { status: "erfolg", meldung: MELDUNGEN.linkGesendet, email: "lea@web.de" }
    expect(await passwortVergessen(leer, formular(eingabe))).toEqual(erwartet)
    expect(await bestaetigungErneutSenden(leer, formular(eingabe))).toEqual(erwartet)
  })
})

describe("erstes Login ohne Profil (PROJ-4 AC-1)", () => {
  const mitNutzer = { data: { user: { id: "u-1" } }, error: null }

  it("schickt Mitglieder ohne Namen zum Profilformular", async () => {
    m.auth.signInWithPassword.mockResolvedValue(mitNutzer)
    m.profil.mockResolvedValue({ data: { vorname: null } })
    await expect(anmelden(leer, formular(anmeldung))).rejects.toThrow("REDIRECT:/profil/bearbeiten")
  })

  it("lässt Mitglieder mit Profil und bestimmte Ziele unverändert", async () => {
    m.auth.signInWithPassword.mockResolvedValue(mitNutzer)
    await expect(anmelden(leer, formular(anmeldung))).rejects.toThrow("REDIRECT:/dashboard")
    m.profil.mockResolvedValue({ data: { vorname: null } })
    await expect(anmelden(leer, formular({ ...anmeldung, weiter: "/dashboard/beitraege" }))).rejects.toThrow("REDIRECT:/dashboard/beitraege")
  })

  it("begrüßt nach der Bestätigung im Profilformular", async () => {
    m.auth.verifyOtp.mockResolvedValue(mitNutzer)
    m.profil.mockResolvedValue({ data: { vorname: null } })
    await expect(adresseBestaetigen(leer, formular({ tokenHash: "abc" }))).rejects.toThrow("REDIRECT:/profil/bearbeiten?hinweis=willkommen")
  })
})

describe("Links aus der Mail", () => {
  it("bestätigt die Adresse erst beim Absenden und begrüßt im Konto (AC-2)", async () => {
    await expect(adresseBestaetigen(leer, formular({ tokenHash: "abc" }))).rejects.toThrow("REDIRECT:/dashboard?hinweis=willkommen")
    expect(m.auth.verifyOtp).toHaveBeenCalledWith({ type: "email", token_hash: "abc" })
  })

  it("meldet abgelaufene oder benutzte Links verständlich (AC-4, EC-1)", async () => {
    m.auth.verifyOtp.mockResolvedValue({ error: { code: "otp_expired", status: 403 } })
    expect((await adresseBestaetigen(leer, formular({ tokenHash: "alt" }))).meldung).toBe(MELDUNGEN.linkUngueltig)
  })

  it("setzt das neue Passwort, beendet andere Sitzungen und leitet zum Konto (AC-18)", async () => {
    await expect(neuesPasswortSetzen(leer, formular({ tokenHash: "abc", passwort: "neuesgeheim" }))).rejects.toThrow(
      "REDIRECT:/dashboard?hinweis=passwort"
    )
    expect(m.auth.verifyOtp).toHaveBeenCalledWith({ type: "recovery", token_hash: "abc" })
    expect(m.auth.updateUser).toHaveBeenCalledWith({ password: "neuesgeheim" })
    expect(m.auth.signOut).toHaveBeenCalledWith({ scope: "others" })
  })

  it("prüft beim neuen Passwort die Mindestlänge, bevor der Link benutzt wird (AC-16)", async () => {
    const z = await neuesPasswortSetzen(leer, formular({ tokenHash: "abc", passwort: "kurz" }))
    expect(z.meldung).toBe("Dein Passwort braucht mindestens 8 Zeichen.")
    expect(m.auth.verifyOtp).not.toHaveBeenCalled()
  })
})

describe("Konto", () => {
  it("löscht nur das eigene Konto und meldet ab (AC-13)", async () => {
    m.aktuellerNutzer.mockResolvedValue({ id: "u-1" })
    await expect(kontoLoeschenAktion()).rejects.toThrow("REDIRECT:/?hinweis=geloescht")
    expect(m.kontoLoeschen).toHaveBeenCalledWith("u-1")
  })

  it("verlangt für das Löschen eine Anmeldung", async () => {
    m.aktuellerNutzer.mockResolvedValue(null)
    await expect(kontoLoeschenAktion()).rejects.toThrow("REDIRECT:/anmelden")
    expect(m.kontoLoeschen).not.toHaveBeenCalled()
  })
})
