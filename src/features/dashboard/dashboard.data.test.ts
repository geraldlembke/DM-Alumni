import { kachelZahl } from "./dashboard.data"

const m = vi.hoisted(() => ({ chatKennzahlen: vi.fn(), anzahlBeitraege: vi.fn() }))

vi.mock("server-only", () => ({}))
vi.mock("@/lib/supabase/nutzer", () => ({ angemeldeterNutzer: vi.fn() }))
vi.mock("@/features/profil/profil.data", () => ({ eigenesProfil: vi.fn() }))
vi.mock("@/features/chats/chats.data", () => ({ chatKennzahlen: m.chatKennzahlen }))
vi.mock("@/features/wissen/wissen.data", () => ({ anzahlBeitraege: m.anzahlBeitraege }))

describe("kachelZahl", () => {
  it("zeigt die Mitgliederzahl (AC-17)", async () => {
    m.chatKennzahlen.mockResolvedValue({ aktiveChats: 3, gruppenchats: 2, mitglieder: 41 })
    expect(await kachelZahl("mitglieder")).toBe(41)
  })

  it("zeigt keine Zahl, wenn die Zählung scheitert (AC-18, BUG-7)", async () => {
    m.chatKennzahlen.mockRejectedValue(new Error("Mitglieder nicht zählbar"))
    expect(await kachelZahl("mitglieder")).toBeNull()
  })
})
