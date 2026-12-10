import { pruefeProjektAdresse } from "./admin"

vi.mock("server-only", () => ({}))

describe("pruefeProjektAdresse", () => {
  it("lässt die reine Projekt-Adresse durch", () => {
    expect(pruefeProjektAdresse("https://abc.supabase.co")).toBe("https://abc.supabase.co")
    expect(pruefeProjektAdresse("https://abc.supabase.co/")).toBe("https://abc.supabase.co")
  })

  it("erklärt eine Adresse mit Pfad, statt sie still kaputt zu benutzen", () => {
    expect(() => pruefeProjektAdresse("https://abc.supabase.co/rest/v1/")).toThrow('keinen Pfad enthalten (gefunden: "/rest/v1/")')
  })

  it("meldet eine fehlende Adresse", () => {
    expect(() => pruefeProjektAdresse(undefined)).toThrow("NEXT_PUBLIC_SUPABASE_URL fehlt")
  })
})
