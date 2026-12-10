import { begruessung, kennzahlText, zahlzeile, relativeZeit } from "./dashboard.rules"

describe("begruessung", () => {
  it("begrüßt mit dem Vornamen (AC-1)", () => {
    expect(begruessung("Lea")).toBe("Willkommen zurück, Lea!")
    expect(begruessung("  Lea ")).toBe("Willkommen zurück, Lea!")
  })

  it("lässt den Namen weg, wenn keiner da ist (EC-2)", () => {
    expect(begruessung(null)).toBe("Willkommen zurück!")
    expect(begruessung("   ")).toBe("Willkommen zurück!")
  })
})

describe("kennzahlText", () => {
  it("kürzt sehr große Zahlen auf „999+“ (EC-3)", () => {
    expect(kennzahlText(0)).toBe("0")
    expect(kennzahlText(999)).toBe("999")
    expect(kennzahlText(1000)).toBe("999+")
  })
})

describe("zahlzeile", () => {
  it("nennt die Zahl jeder Kachel in Einzahl oder Mehrzahl (AC-17)", () => {
    expect(zahlzeile("mitglieder", 1)).toBe("1 Mitglied im Netzwerk")
    expect(zahlzeile("mitglieder", 128)).toBe("128 Mitglieder im Netzwerk")
    expect(zahlzeile("chats", 0)).toBe("0 aktive Chats")
    expect(zahlzeile("chats", 1)).toBe("1 aktiver Chat")
    expect(zahlzeile("chats", 3)).toBe("3 aktive Chats")
    expect(zahlzeile("beitraege", 1)).toBe("1 Beitrag im Netzwerk")
    expect(zahlzeile("beitraege", 12)).toBe("12 Beiträge im Netzwerk")
  })

  it("kürzt auch hier sehr große Zahlen (EC-3)", () => {
    expect(zahlzeile("mitglieder", 1000)).toBe("999+ Mitglieder im Netzwerk")
  })
})

describe("relativeZeit", () => {
  const jetzt = new Date("2026-11-13T12:00:00Z")
  const vor = (ms: number) => new Date(jetzt.getTime() - ms)
  const minute = 60_000
  const stunde = 60 * minute
  const tag = 24 * stunde

  it("beschreibt den Zeitpunkt wie im Gespräch", () => {
    expect(relativeZeit(vor(20_000), jetzt)).toBe("gerade eben")
    expect(relativeZeit(vor(minute), jetzt)).toBe("vor 1 Minute")
    expect(relativeZeit(vor(5 * minute), jetzt)).toBe("vor 5 Minuten")
    expect(relativeZeit(vor(stunde), jetzt)).toBe("vor 1 Stunde")
    expect(relativeZeit(vor(2 * stunde), jetzt)).toBe("vor 2 Stunden")
    expect(relativeZeit(vor(tag + stunde), jetzt)).toBe("gestern")
    expect(relativeZeit(vor(3 * tag), jetzt)).toBe("vor 3 Tagen")
  })

  it("nennt ab einer Woche das Datum", () => {
    expect(relativeZeit(new Date("2026-11-04T09:00:00Z"), jetzt)).toBe("4. Nov.")
  })
})
