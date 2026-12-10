import { beitraegeFiltern, formatEinfuegen, kurztext, zerlege, type BeitragKurz } from "./wissen.rules"
import { beitragEingabe, wissenFilter } from "./wissen.schema"

describe("zerlege – erlaubte Formatierung (AC-12)", () => {
  it("erkennt Überschriften, Absätze, Aufzählungen und Nummerierungen", () => {
    const bloecke = zerlege("## Mein Weg\nErster Satz.\nZweite Zeile.\n\n- Punkt A\n- Punkt B\n\n1. Eins\n2. Zwei")
    expect(bloecke.map((b) => b.art)).toEqual(["ueberschrift", "absatz", "liste", "liste"])
    expect(bloecke[1]).toEqual({ art: "absatz", teile: [{ art: "text", text: "Erster Satz.\nZweite Zeile." }] })
    expect(bloecke[2]).toMatchObject({ geordnet: false, punkte: [[{ text: "Punkt A" }], [{ text: "Punkt B" }]] })
    expect(bloecke[3]).toMatchObject({ geordnet: true })
  })

  it("macht Fett und Links, nackte Adressen ohne Satzzeichen", () => {
    const [absatz] = zerlege("Schau **hier** und [Seite](https://dhbw.de) oder https://example.org.")
    expect(absatz).toEqual({
      art: "absatz",
      teile: [
        { art: "text", text: "Schau " },
        { art: "fett", teile: [{ art: "text", text: "hier" }] },
        { art: "text", text: " und " },
        { art: "link", text: "Seite", href: "https://dhbw.de/" },
        { art: "text", text: " oder " },
        { art: "link", text: "https://example.org", href: "https://example.org/" },
        { art: "text", text: "." },
      ],
    })
  })

  it("lässt HTML und gefährliche Links als Text stehen (EC-2)", () => {
    const [absatz] = zerlege('<script>alert(1)</script> [klick](javascript:alert(1)) <img src=x onerror="x">')
    expect(absatz!.art).toBe("absatz")
    const teile = (absatz as { teile: { art: string }[] }).teile
    expect(teile.every((t) => t.art === "text")).toBe(true)
  })
})

describe("kurztext", () => {
  it("nimmt den Anfang ohne Formatierungszeichen (AC-1)", () => {
    expect(kurztext("## Titel\n**Fett** und [Link](https://a.de)\n- Punkt")).toBe("Titel Fett und Link Punkt")
    expect(kurztext("x".repeat(300))).toHaveLength(180)
  })
})

describe("beitraegeFiltern", () => {
  const b = (id: string, thema: BeitragKurz["thema"], titel: string, text = "Text"): BeitragKurz => ({ id, thema, titel, text, erstelltAm: "" })
  const liste = [b("1", "karriere", "Mein erster Job"), b("2", "sonstiges", "Von Mannheim nach Berlin", "Agenturleben"), b("3", "karriere", "Bewerbung")]

  it("kombiniert Thema und Suche in Titel und Text (AC-2)", () => {
    expect(beitraegeFiltern(liste, wissenFilter.parse({ thema: "karriere" })).map((x) => x.id)).toEqual(["1", "3"])
    expect(beitraegeFiltern(liste, wissenFilter.parse({ q: "agentur" })).map((x) => x.id)).toEqual(["2"])
    expect(beitraegeFiltern(liste, wissenFilter.parse({ q: "job", thema: "sonstiges" }))).toEqual([])
    expect(wissenFilter.parse({ thema: "quatsch" }).thema).toBe("alle")
  })
})

describe("formatEinfuegen – Werkzeugleiste (AC-12)", () => {
  it("setzt Fett um die Auswahl und markiert den Inhalt", () => {
    expect(formatEinfuegen("ganz wichtig hier", 5, 12, "fett")).toEqual({ text: "ganz **wichtig** hier", start: 7, ende: 14 })
  })

  it("macht aus Zeilen eine Überschrift, Aufzählung oder Nummerierung", () => {
    expect(formatEinfuegen("A\nB\nC", 2, 5, "liste").text).toBe("A\n- B\n- C")
    expect(formatEinfuegen("A\nB\nC", 2, 5, "nummern").text).toBe("A\n1. B\n2. C")
    expect(formatEinfuegen("Titel", 0, 0, "ueberschrift").text).toBe("## Titel")
    expect(formatEinfuegen("- B", 0, 3, "nummern").text).toBe("1. B")
  })

  it("fügt einen Link ein und setzt den Cursor hinter https://", () => {
    const r = formatEinfuegen("Seite", 0, 5, "link")
    expect(r.text).toBe("[Seite](https://)")
    expect(r.start).toBe(r.text.length - 1)
  })
})

describe("beitragEingabe", () => {
  const ID = "0b3c7a8e-1111-4222-8333-944455556666"
  it("prüft Titel, Thema und Textlänge (AC-5, EC-4)", () => {
    const r = beitragEingabe.safeParse({ titel: "Hi", thema: "", text: "kurz", clientId: ID })
    expect(r.success ? [] : r.error.issues.map((i) => i.path[0])).toEqual(["titel", "thema", "text"])
    expect(beitragEingabe.safeParse({ titel: "Mein Weg", thema: "karriere", text: "x".repeat(10001), clientId: ID }).success).toBe(false)
    expect(beitragEingabe.safeParse({ titel: "Mein Weg", thema: "karriere", text: "x".repeat(10000), clientId: ID }).success).toBe(true)
  })
})

// PROJ-9 BUG-19: the Markdown selection is read in one pass – no input of the allowed length (10 000
// characters) may make it backtrack over the rest of the text again and again.
describe("zerlege und kurztext in linearer Zeit (BUG-19)", () => {
  const angriffe = {
    "viele [ ohne ]": ("http://a.de ").repeat(200) + "[".repeat(7600),
    "viele ](http:// ohne )": "[a](http://x".repeat(830),
    "viele ** ohne Ende": "**a".repeat(3300),
    "viele Adressen": "http://a.de/x ".repeat(700),
    "nur Leerraum und Umbrüche": " \n".repeat(5000),
    "viele Listenzeichen": "\n - ".repeat(2500),
    // BUG-24: line starts, punctuation after an address, list and heading lines padded with blanks.
    "viele Zeilenumbrüche": "\n".repeat(9999) + "x",
    "viele Wagenrückläufe": "\r".repeat(10000),
    "Adresse mit langem Satzzeichen-Lauf": "http://a" + "!".repeat(9990) + "a",
    "Überschrift mit Leerzeichen": "#" + " ".repeat(9998) + "\n",
    "Listenpunkt mit Leerzeichen": "-" + " ".repeat(9998) + "\n",
    "Nummer mit Leerzeichen": "1." + " ".repeat(9997) + "\n",
  }

  it.each(Object.entries(angriffe))("%s: unter 50 ms", (_, text) => {
    expect(text.length).toBeLessThanOrEqual(10000)
    const start = performance.now()
    zerlege(text)
    kurztext(text)
    expect(performance.now() - start).toBeLessThan(50)
  })

  it("erkennt Links, Adressen und Fett genau wie vorher, auch in Grenzfällen", () => {
    // Output of the previous regular-expression parser for the same text.
    expect(zerlege("[[x](https://a.de) **f*e** ***g** http://b.de, [kaputt](ftp://c) **")).toEqual([
      {
        art: "absatz",
        teile: [
          { art: "link", text: "[x", href: "https://a.de/" },
          { art: "text", text: " **f*e" },
          { art: "fett", teile: [{ art: "text", text: " " }] },
          { art: "text", text: "*g" },
          {
            art: "fett",
            teile: [{ art: "text", text: " " }, { art: "link", text: "http://b.de", href: "http://b.de/" }, { art: "text", text: ", [kaputt](ftp://c) " }],
          },
        ],
      },
    ])
    expect(kurztext("Siehe [Seite](https://dhbw.de) und **fett**")).toBe("Siehe Seite und fett")
  })
})

describe("Aufgefüllter Text über die Längengrenze hinaus (BUG-24)", () => {
  // The database counts the length without surrounding blanks, so a post can carry far more characters.
  it("bleibt auch bei 210 000 Zeichen schnell", () => {
    const text = "x".repeat(20) + "\n".repeat(9980) + " ".repeat(200000)
    const start = performance.now()
    kurztext(text)
    zerlege(text)
    expect(performance.now() - start).toBeLessThan(200)
  })

  it("erkennt Überschriften, Punkte und Nummern weiter wie vorher", () => {
    expect(zerlege("## Titel\n  - Punkt\n* Stern\n12) Zwölf\n####x\n#ohne\n-ohne\n1.ohne\n# \n- ")).toEqual([
      { art: "ueberschrift", teile: [{ art: "text", text: "Titel" }] },
      { art: "liste", geordnet: false, punkte: [[{ art: "text", text: "Punkt" }], [{ art: "text", text: "Stern" }]] },
      { art: "liste", geordnet: true, punkte: [[{ art: "text", text: "Zwölf" }]] },
      { art: "absatz", teile: [{ art: "text", text: "####x\n#ohne\n-ohne\n1.ohne\n# \n- " }] },
    ])
    expect(kurztext("## Titel\n\n- eins\n2. zwei http://a.de!!")).toBe("Titel eins zwei http://a.de!!")
  })
})

