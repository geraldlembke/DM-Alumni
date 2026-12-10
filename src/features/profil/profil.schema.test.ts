import { fotoDatei, profilEingabe, type ProfilFormularWerte, hoechstesAnfangsjahr } from "./profil.schema"

const gueltig: ProfilFormularWerte = {
  vorname: " Lea ",
  nachname: "Weber",
  studiengang: "MMK",
  anfangsjahr: "2024",
  beruf: "",
  stadt: "Mannheim",
  kurzvorstellung: "",
  interessen: ["UX", "ux"],
  linkedin: "",
  instagram: "",
  stadtSichtbar: false,
  berufSichtbar: true,
  linkedinSichtbar: true,
  instagramSichtbar: true,
}

function fehlerAn(werte: Partial<ProfilFormularWerte>) {
  const r = profilEingabe.safeParse({ ...gueltig, ...werte })
  return r.success ? [] : r.error.issues.map((i) => String(i.path[0]))
}

describe("profilEingabe", () => {
  it("nimmt ein gültiges Profil an und macht es speicherfertig (AC-2)", () => {
    const r = profilEingabe.parse(gueltig)
    expect(r).toMatchObject({ vorname: "Lea", anfangsjahr: 2024, beruf: null, linkedin: null, interessen: ["UX"] })
  })

  it("meldet fehlende Pflichtfelder am jeweiligen Feld (AC-3)", () => {
    expect(fehlerAn({ vorname: "  ", nachname: "" })).toEqual(["vorname", "nachname"])
    expect(fehlerAn({ studiengang: "XYZ" as never })).toEqual(["studiengang"])
    expect(fehlerAn({ anfangsjahr: "1989" })).toEqual(["anfangsjahr"])
    expect(fehlerAn({ anfangsjahr: "abc" })).toEqual(["anfangsjahr"])
  })

  it("nimmt als Jahrgang höchstens das nächste Jahr an (PROJ-4 AC-22)", () => {
    const naechstes = new Date().getFullYear() + 1
    expect(fehlerAn({ anfangsjahr: String(naechstes) })).toEqual([])
    expect(fehlerAn({ anfangsjahr: String(naechstes + 1) })).toEqual(["anfangsjahr"])
    expect(hoechstesAnfangsjahr(new Date("2026-11-17"))).toBe(2027)
  })

  it("erlaubt nur eine Stadt, keine Adresse (AC-6)", () => {
    expect(fehlerAn({ stadt: "Hauptstraße 5, 68159 Mannheim" })).toEqual(["stadt"])
  })

  it("begrenzt die Kurzvorstellung auf 500 Zeichen (EC-3)", () => {
    expect(fehlerAn({ kurzvorstellung: "x".repeat(500) })).toEqual([])
    expect(fehlerAn({ kurzvorstellung: "x".repeat(501) })).toEqual(["kurzvorstellung"])
  })

  it("prüft LinkedIn-Link und Schlagworte", () => {
    expect(fehlerAn({ linkedin: "https://evil.example/linkedin.com" })).toEqual(["linkedin"])
    expect(fehlerAn({ linkedin: "https://linkedin.com/in/lea" })).toEqual([])
    expect(fehlerAn({ interessen: ["x"] })).toEqual(["interessen"])
  })

  it("prüft den Instagram-Link (AC-37)", () => {
    expect(fehlerAn({ instagram: "https://evil.example/instagram.com" })).toEqual(["instagram"])
    expect(fehlerAn({ instagram: "https://instagram.com/lea" })).toEqual([])
  })
})

describe("fotoDatei", () => {
  it("nimmt nur JPG, PNG oder WebP bis 5 MB (EC-6)", () => {
    expect(fotoDatei.safeParse(new Blob(["x"], { type: "image/png" })).success).toBe(true)
    expect(fotoDatei.safeParse(new Blob(["x"], { type: "application/pdf" })).success).toBe(false)
    expect(fotoDatei.safeParse(new Blob([new Uint8Array(5 * 1024 * 1024 + 1)], { type: "image/jpeg" })).success).toBe(false)
    expect(fotoDatei.safeParse(new Blob([], { type: "image/jpeg" })).success).toBe(false)
  })
})
