import { initialen, interessenBereinigen, istVollstaendig, sichtbareFelder, type Profil } from "./profil.rules"

const profil: Profil = {
  vorname: "Lea",
  nachname: "Weber",
  studiengang: "MMK",
  anfangsjahr: 2024,
  beruf: "Social Media Managerin",
  stadt: "Mannheim",
  kurzvorstellung: "Hallo!",
  interessen: ["Social Media"],
  linkedin: "https://www.linkedin.com/in/lea",
  instagram: "https://www.instagram.com/lea",
  fotoPfad: null,
  stadtSichtbar: false,
  berufSichtbar: true,
  linkedinSichtbar: false,
  instagramSichtbar: false,
}

describe("istVollstaendig", () => {
  it("verlangt Vorname, Nachname, Studiengang und Anfangsjahr (AC-2)", () => {
    expect(istVollstaendig(profil)).toBe(true)
    expect(istVollstaendig({ ...profil, nachname: null })).toBe(false)
    expect(istVollstaendig({ ...profil, studiengang: null })).toBe(false)
    expect(istVollstaendig({ ...profil, anfangsjahr: null })).toBe(false)
  })
})

describe("sichtbareFelder", () => {
  it("zeigt nicht freigegebene Felder anderen nie (AC-7, AC-9)", () => {
    const sicht = sichtbareFelder(profil)
    expect(sicht.stadt).toBeNull()
    expect(sicht.linkedin).toBeNull()
    expect(sicht.instagram).toBeNull()
    expect(sicht.beruf).toBe("Social Media Managerin")
    expect(sicht).not.toHaveProperty("stadtSichtbar")
  })

  it("zeigt freigegebene Felder", () => {
    expect(sichtbareFelder({ ...profil, stadtSichtbar: true }).stadt).toBe("Mannheim")
  })
})

describe("interessenBereinigen", () => {
  it("entfernt Leeres und Doppelte ohne Groß-/Kleinschreibung und begrenzt auf 10", () => {
    expect(interessenBereinigen(["  Social   Media ", "social media", "", "UX"])).toEqual(["Social Media", "UX"])
    expect(interessenBereinigen(Array.from({ length: 12 }, (_, i) => `Thema ${i}`))).toHaveLength(10)
  })
})

describe("initialen", () => {
  it("nimmt Vor- und Nachname, sonst die E-Mail (EC-5)", () => {
    expect(initialen("Lea", "Weber")).toBe("LW")
    expect(initialen(null, null, "lea@web.de")).toBe("L")
    expect(initialen(null, null)).toBe("?")
  })
})
