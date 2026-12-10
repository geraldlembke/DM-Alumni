import { gruppeEingabe, meldungEingabe, nachrichtEingabe } from "./chats.schema"

const ID = "0b3c7a8e-1111-4222-8333-944455556666"

describe("nachrichtEingabe", () => {
  it("lehnt leere und zu lange Nachrichten ab (AC-9)", () => {
    expect(nachrichtEingabe.safeParse({ chatId: ID, clientId: ID, text: "   " }).success).toBe(false)
    expect(nachrichtEingabe.safeParse({ chatId: ID, clientId: ID, text: "x".repeat(2001) }).success).toBe(false)
    expect(nachrichtEingabe.parse({ chatId: ID, clientId: ID, text: "  Hallo  " }).text).toBe("Hallo")
  })

  it("lässt HTML als Text durch, es wird nie ausgeführt (EC-7)", () => {
    expect(nachrichtEingabe.parse({ chatId: ID, clientId: ID, text: "<script>x</script>" }).text).toBe("<script>x</script>")
  })
})

describe("gruppeEingabe", () => {
  it("verlangt Name, Kategorie und Sichtbarkeit (AC-16)", () => {
    expect(gruppeEingabe.safeParse({ name: "Freelance Talk", beschreibung: "", kategorie: "karriere", sichtbarkeit: "privat" }).success).toBe(true)
    const r = gruppeEingabe.safeParse({ name: "ab", beschreibung: "x".repeat(301), kategorie: "", sichtbarkeit: "geheim" })
    expect(r.success ? [] : r.error.issues.map((i) => i.path[0])).toEqual(["name", "beschreibung", "kategorie", "sichtbarkeit"])
  })
})

describe("meldungEingabe", () => {
  it("verlangt einen kurzen Grund (AC-23)", () => {
    expect(meldungEingabe.safeParse({ chatId: ID, gemeldetId: ID, grund: "doof" }).success).toBe(false)
    expect(meldungEingabe.safeParse({ chatId: ID, gemeldetId: ID, grund: "Schickt mir dauernd Werbung." }).success).toBe(true)
  })
})
