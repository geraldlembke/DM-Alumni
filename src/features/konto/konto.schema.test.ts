import {
  anmeldungAnfrage,
  emailFeld,
  MELDUNG_BEDINGUNGEN,
  MELDUNG_EMAIL,
  MELDUNG_PASSWORT_KURZ,
  neuesPasswortAnfrage,
  registrierungAnfrage,
} from "./konto.schema"

function meldung(ergebnis: { success: boolean; error?: { issues: { message: string }[] } }) {
  return ergebnis.success ? null : ergebnis.error!.issues[0].message
}

describe("konto.schema", () => {
  it("nimmt eine E-Mail getrimmt und kleingeschrieben an", () => {
    expect(emailFeld.parse("  Lea.Mueller@Web.DE ")).toBe("lea.mueller@web.de")
  })

  it.each(["", "lea", "lea@", "lea.mueller@web", "a".repeat(250) + "@web.de"])("lehnt %j als E-Mail ab (AC-3)", (wert) => {
    expect(meldung(emailFeld.safeParse(wert))).toBe(MELDUNG_EMAIL)
  })

  it("verlangt mindestens 8 Zeichen für ein neues Passwort (AC-16)", () => {
    const zuKurz = registrierungAnfrage.safeParse({ email: "lea@web.de", passwort: "1234567", nutzungsbedingungen: true, botToken: "t" })
    expect(meldung(zuKurz)).toBe(MELDUNG_PASSWORT_KURZ)
    const passt = registrierungAnfrage.safeParse({ email: "lea@web.de", passwort: "12345678", nutzungsbedingungen: true, botToken: "t" })
    expect(passt.success).toBe(true)
  })

  it("lehnt Passwörter über 72 Zeichen ab", () => {
    expect(neuesPasswortAnfrage.safeParse({ passwort: "x".repeat(73), tokenHash: "h" }).success).toBe(false)
  })

  it("verlangt die Zustimmung zu den Nutzungsbedingungen (AC-15)", () => {
    const ergebnis = registrierungAnfrage.safeParse({ email: "lea@web.de", passwort: "12345678", nutzungsbedingungen: false, botToken: "t" })
    expect(meldung(ergebnis)).toBe(MELDUNG_BEDINGUNGEN)
  })

  it("verlangt bei der Anmeldung ein Bot-Token, aber keine Mindestlänge fürs Passwort", () => {
    expect(anmeldungAnfrage.safeParse({ email: "lea@web.de", passwort: "kurz", botToken: "" }).success).toBe(false)
    expect(anmeldungAnfrage.safeParse({ email: "lea@web.de", passwort: "kurz", botToken: "t" }).success).toBe(true)
  })
})
