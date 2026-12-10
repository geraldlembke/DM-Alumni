import { erkenneStadt, regionVon, STAEDTE, stadtVorschlaege } from "./staedte.rules"

describe("erkenneStadt", () => {
  it("erkennt Städte unabhängig von Schreibweise und Umlauten (PROJ-6 AC-5)", () => {
    expect(erkenneStadt("Mannheim")?.name).toBe("Mannheim")
    expect(erkenneStadt("  köln ")?.name).toBe("Köln")
    expect(erkenneStadt("Muenchen")?.name).toBe("München")
    expect(erkenneStadt("Frankfurt")?.name).toBe("Frankfurt am Main")
    expect(erkenneStadt("Frankfurt a.M.")?.name).toBe("Frankfurt am Main")
  })

  it("kennt unbekannte Orte nicht – die stehen dann nur in der Liste (PROJ-6 AC-12)", () => {
    expect(erkenneStadt("Hintertupfingen")).toBeNull()
    expect(erkenneStadt("")).toBeNull()
    expect(erkenneStadt(null)).toBeNull()
  })
})

describe("stadtVorschlaege", () => {
  it("schlägt ab zwei Buchstaben passende Städte vor, Anfänge zuerst (PROJ-4 AC-20)", () => {
    expect(stadtVorschlaege("M")).toEqual([])
    expect(stadtVorschlaege("Man")).toEqual(["Mannheim"])
    expect(stadtVorschlaege("heim")).toContain("Mannheim")
    expect(stadtVorschlaege("Hei")[0]).toMatch(/^Hei/)
  })
})

// The map's bounds (src/features/mitglieder/deutschland-umriss.ts); shared code must not import features.
const GRENZEN = { westen: 5.8, osten: 15.1, sueden: 47.2, norden: 55.1 }

describe("regionVon", () => {
  it("fasst nahe Städte zu einem Ballungsraum um die größere Stadt zusammen (PROJ-6 AC-5)", () => {
    expect(regionVon("Heidelberg")?.name).toBe("Mannheim")
    expect(regionVon("Ludwigshafen")?.name).toBe("Mannheim")
    expect(regionVon("Offenbach am Main")?.name).toBe("Frankfurt am Main")
    expect(regionVon("Mannheim")?.name).toBe("Mannheim")
    expect(regionVon("Stuttgart")?.name).toBe("Stuttgart")
    expect(regionVon("München")?.name).toBe("München")
    expect(regionVon("Hintertupfingen")).toBeNull()
  })
})

describe("STAEDTE", () => {
  it("liegen alle innerhalb der Karte und sind eindeutig", () => {
    for (const s of STAEDTE) {
      expect(s.lat).toBeGreaterThan(GRENZEN.sueden)
      expect(s.lat).toBeLessThan(GRENZEN.norden)
      expect(s.lon).toBeGreaterThan(GRENZEN.westen)
      expect(s.lon).toBeLessThan(GRENZEN.osten)
    }
    expect(new Set(STAEDTE.map((s) => s.name)).size).toBe(STAEDTE.length)
  })
})
