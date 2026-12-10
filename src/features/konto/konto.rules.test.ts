import { anmeldeFehler, entscheideWeiterleitung, linkFehler, sichererRueckkehrPfad, STANDARD_ZIEL } from "./konto.rules"

describe("sichererRueckkehrPfad", () => {
  it("lässt interne Pfade durch", () => {
    expect(sichererRueckkehrPfad("/konto")).toBe("/konto")
    expect(sichererRueckkehrPfad("/dashboard/beitraege?thema=karriere")).toBe("/dashboard/beitraege?thema=karriere")
  })

  it.each([null, undefined, "", "https://boese.de", "//boese.de", "/\\boese.de", "konto", "/a\nb"])(
    "ersetzt %j durch das Standardziel",
    (weiter) => {
      expect(sichererRueckkehrPfad(weiter)).toBe(STANDARD_ZIEL)
    }
  )
})

describe("entscheideWeiterleitung", () => {
  it("schickt Ausgeloggte von geschützten Seiten zum Login und merkt sich das Ziel (AC-6)", () => {
    expect(entscheideWeiterleitung("/konto", "", false)).toEqual({ ziel: "/anmelden?weiter=%2Fkonto" })
    expect(entscheideWeiterleitung("/dashboard/beitraege/42", "?x=1", false)).toEqual({ ziel: "/anmelden?weiter=%2Fdashboard%2Fbeitraege%2F42%3Fx%3D1" })
  })

  it("lässt Ausgeloggte auf öffentliche Seiten", () => {
    expect(entscheideWeiterleitung("/", "", false)).toBeNull()
    expect(entscheideWeiterleitung("/anmelden", "", false)).toBeNull()
    expect(entscheideWeiterleitung("/kontakt", "", false)).toBeNull()
  })

  it("schickt Eingeloggte von Anmelden und Registrieren weg, lässt sie aber auf geschützte Seiten", () => {
    expect(entscheideWeiterleitung("/anmelden", "", true)).toEqual({ ziel: STANDARD_ZIEL })
    expect(entscheideWeiterleitung("/registrieren", "", true)).toEqual({ ziel: STANDARD_ZIEL })
    expect(entscheideWeiterleitung("/konto", "", true)).toBeNull()
  })
})

describe("anmeldeFehler", () => {
  it("verrät nicht, ob es ein Konto gibt (AC-10)", () => {
    expect(anmeldeFehler("invalid_credentials")).toBe("falscheDaten")
    expect(anmeldeFehler("user_not_found")).toBe("falscheDaten")
    expect(anmeldeFehler(undefined, 400)).toBe("falscheDaten")
  })

  it("unterscheidet nicht bestätigt, zu viele Versuche, Bot-Schutz und Serverfehler", () => {
    expect(anmeldeFehler("email_not_confirmed")).toBe("nichtBestaetigt")
    expect(anmeldeFehler("over_request_rate_limit")).toBe("zuViele")
    expect(anmeldeFehler("captcha_failed")).toBe("botSchutz")
    expect(anmeldeFehler(undefined, 503)).toBe("technisch")
  })
})

describe("linkFehler", () => {
  it("behandelt eine schon registrierte Adresse wie Erfolg (EC-7, AC-10)", () => {
    expect(linkFehler("email_exists", 422)).toBeNull()
    expect(linkFehler("user_already_exists", 422)).toBeNull()
    // Supabase's per-address mail limit only hits addresses that exist (BUG-6).
    expect(linkFehler("over_email_send_rate_limit", 429)).toBeNull()
  })

  it("meldet nur Grenzen, Bot-Schutz, unsichere Passwörter und Serverfehler", () => {
    expect(linkFehler("over_request_rate_limit", 429)).toBe("zuViele")
    expect(linkFehler("captcha_failed", 400)).toBe("botSchutz")
    expect(linkFehler("weak_password", 422)).toBe("schwachesPasswort")
    expect(linkFehler("email_address_invalid", 400)).toBe("emailUngueltig")
    expect(linkFehler("email_address_not_authorized", 400)).toBe("technisch")
    expect(linkFehler(undefined, 500)).toBe("technisch")
  })
})
