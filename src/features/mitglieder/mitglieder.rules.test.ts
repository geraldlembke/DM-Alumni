import { filterOptionen, kreisGroesse, mitgliederFiltern, leereKarteText, nachStadtZaehlen, ohneKarteText, projiziere, type Mitglied } from "./mitglieder.rules"
import { verzeichnisFilter } from "./mitglieder.schema"

function mitglied(id: string, werte: Partial<Mitglied>): Mitglied {
  return {
    id,
    vorname: "Vor",
    nachname: id,
    studiengang: "MMK",
    anfangsjahr: 2023,
    stadt: null,
    beruf: null,
    kurzvorstellung: null,
    interessen: [],
    linkedin: null,
    instagram: null,
    fotoAdresse: null,
    ...werte,
  }
}

const alle = [
  mitglied("a", { vorname: "Lisa", nachname: "Müller", stadt: "Mannheim", anfangsjahr: 2023 }),
  mitglied("b", { vorname: "Jonas", nachname: "Weber", stadt: "mannheim", studiengang: "MPG", anfangsjahr: 2022 }),
  mitglied("c", { vorname: "Sophie", nachname: "Reinhardt", stadt: "Muenchen", studiengang: "MPG", anfangsjahr: 2024 }),
  mitglied("d", { vorname: "Max", nachname: "Fischer", stadt: "Hintertupfingen" }),
  mitglied("e", { vorname: "Anna", nachname: "Schmidt", stadt: null }),
]
const filter = (werte: Record<string, string>) => verzeichnisFilter.parse(werte)
const ids = (liste: Mitglied[]) => liste.map((m) => m.id)

describe("mitgliederFiltern", () => {
  it("sucht nach Namen (AC-2)", () => {
    expect(ids(mitgliederFiltern(alle, filter({ q: "müll" })))).toEqual(["a"])
    expect(ids(mitgliederFiltern(alle, filter({ q: "Jonas Weber" })))).toEqual(["b"])
  })

  it("kombiniert Studiengang, Jahrgang und Stadt, egal wie die Stadt geschrieben ist (AC-3, AC-13)", () => {
    expect(ids(mitgliederFiltern(alle, filter({ studiengang: "MPG" })))).toEqual(["b", "c"])
    expect(ids(mitgliederFiltern(alle, filter({ jahrgang: "2022" })))).toEqual(["b"])
    expect(ids(mitgliederFiltern(alle, filter({ stadt: "Mannheim" })))).toEqual(["a", "b"])
    expect(ids(mitgliederFiltern(alle, filter({ stadt: "Mannheim", studiengang: "MMK" })))).toEqual(["a"])
  })

  it("filtert nach einem Ballungsraum der Karte und lässt ihn für die Kartenzählung weg (AC-13)", () => {
    const mitHeidelberg = [...alle, mitglied("f", { stadt: "Heidelberg" })]
    expect(ids(mitgliederFiltern(mitHeidelberg, filter({ region: "Mannheim" })))).toEqual(["a", "b", "f"])
    expect(ids(mitgliederFiltern(mitHeidelberg, filter({ region: "Mannheim" }), true))).toHaveLength(6)
  })

  it("ignoriert kaputte Filterwerte aus der Adresse", () => {
    expect(filter({ studiengang: "XYZ", jahrgang: "20" })).toMatchObject({ studiengang: "alle", jahrgang: "" })
  })
})

describe("nachStadtZaehlen", () => {
  it("zählt je Ballungsraum und zählt den Rest nicht auf der Karte (AC-5, AC-12, EC-2)", () => {
    const { punkte, ohneKarte } = nachStadtZaehlen([...alle, mitglied("f", { stadt: "Heidelberg" })])
    expect(punkte.map((p) => [p.stadt, p.anzahl, p.staedte])).toEqual([
      ["Mannheim", 3, ["Mannheim", "Heidelberg"]],
      ["München", 1, ["München"]],
    ])
    expect(ohneKarte).toEqual({ ohneOrt: 1, unbekannt: 1 })
  })

  it("gibt einer leeren Karte genau eine Meldung mit dem Grund (EC-1)", () => {
    expect(leereKarteText({ ohneOrt: 0, unbekannt: 1 })).toBe("Kleine Orte kennt die Karte noch nicht.")
    expect(leereKarteText({ ohneOrt: 3, unbekannt: 0 })).toBe("Niemand aus deiner Auswahl zeigt seinen Wohnort.")
    expect(leereKarteText({ ohneOrt: 1, unbekannt: 1 })).toBe("Niemand aus deiner Auswahl ist auf der Karte.")
    expect(leereKarteText({ ohneOrt: 0, unbekannt: 0 })).toBe("Niemand aus deiner Auswahl ist auf der Karte.")
  })

  it("nennt knapp und getrennt, wer warum nicht auf der Karte ist – ohne „freigeben“ (AC-15)", () => {
    expect(ohneKarteText({ ohneOrt: 0, unbekannt: 0 })).toBeNull()
    expect(ohneKarteText({ ohneOrt: 0, unbekannt: 1 })).toBe("Nicht auf der Karte: 1 mit kleinerem Ort.")
    expect(ohneKarteText({ ohneOrt: 2, unbekannt: 0 })).toBe("Nicht auf der Karte: 2 ohne Wohnort.")
    expect(ohneKarteText({ ohneOrt: 2, unbekannt: 3 })).toBe("Nicht auf der Karte: 3 mit kleineren Orten, 2 ohne Wohnort.")
  })

  it("setzt Städte an die richtige Stelle: München südöstlich von Mannheim, Hamburg im Norden", () => {
    const mannheim = projiziere(49.489, 8.467)
    const muenchen = projiziere(48.137, 11.575)
    const hamburg = projiziere(53.551, 9.994)
    expect(muenchen.x).toBeGreaterThan(mannheim.x)
    expect(muenchen.y).toBeGreaterThan(mannheim.y)
    expect(hamburg.y).toBeLessThan(mannheim.y)
  })
})

describe("kreisGroesse", () => {
  it("wächst mit der Zahl, bleibt aber zwischen 18 und 44 px (EC-2)", () => {
    expect(kreisGroesse(1, 1)).toBe(18)
    expect(kreisGroesse(1, 50)).toBe(18)
    expect(kreisGroesse(50, 50)).toBe(44)
    expect(kreisGroesse(10, 50)).toBeGreaterThan(18)
  })
})

describe("filterOptionen", () => {
  it("bietet die vorhandenen Städte und Jahrgänge an, einheitlich geschrieben", () => {
    expect(filterOptionen(alle)).toEqual({ staedte: ["Hintertupfingen", "Mannheim", "München"], jahrgaenge: [2024, 2023, 2022] })
  })
})
