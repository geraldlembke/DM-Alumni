import { angemeldeterNutzer } from "./nutzer"

const getClaims = vi.hoisted(() => vi.fn())
vi.mock("server-only", () => ({}))
vi.mock("./server", () => ({ createClient: async () => ({ auth: { getClaims } }) }))

describe("angemeldeterNutzer", () => {
  it("liefert ID und E-Mail aus dem geprüften Token", async () => {
    getClaims.mockResolvedValue({ data: { claims: { sub: "u-1", email: "lea@web.de" } } })
    expect(await angemeldeterNutzer()).toEqual({ id: "u-1", email: "lea@web.de" })
  })

  it("liefert null ohne Sitzung", async () => {
    getClaims.mockResolvedValue({ data: null })
    expect(await angemeldeterNutzer()).toBeNull()
  })
})
