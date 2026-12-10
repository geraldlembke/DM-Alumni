import { NextRequest, NextResponse } from "next/server"
import { proxy } from "./proxy"

const sitzung = vi.hoisted(() => ({ eingeloggt: false }))

vi.mock("@/lib/supabase/session", () => ({
  aktualisiereSitzung: async (request: NextRequest) => {
    const response = NextResponse.next({ request })
    response.cookies.set("sb-test", "erneuert")
    return { response, eingeloggt: sitzung.eingeloggt }
  },
}))

function anfrage(pfad: string) {
  return new NextRequest(new URL(pfad, "http://localhost:3000"))
}

describe("proxy", () => {
  it("leitet Ausgeloggte von geschützten Seiten zum Login und behält die erneuerte Sitzung (AC-6, EC-6)", async () => {
    sitzung.eingeloggt = false
    const antwort = await proxy(anfrage("/konto"))
    expect(antwort.status).toBe(307)
    expect(antwort.headers.get("location")).toBe("http://localhost:3000/anmelden?weiter=%2Fkonto")
    expect(antwort.cookies.get("sb-test")?.value).toBe("erneuert")
  })

  it("lässt Eingeloggte auf geschützte Seiten (AC-5)", async () => {
    sitzung.eingeloggt = true
    const antwort = await proxy(anfrage("/konto"))
    expect(antwort.headers.get("location")).toBeNull()
  })

  it("schickt Eingeloggte von der Anmeldung zum Dashboard (PROJ-5 AC-9)", async () => {
    sitzung.eingeloggt = true
    const antwort = await proxy(anfrage("/anmelden"))
    expect(antwort.headers.get("location")).toBe("http://localhost:3000/dashboard")
  })

  it("lässt die Startseite für alle offen", async () => {
    sitzung.eingeloggt = false
    expect((await proxy(anfrage("/"))).headers.get("location")).toBeNull()
  })
})
