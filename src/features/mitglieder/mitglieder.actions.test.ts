import { mitgliedProfilLaden } from "./mitglieder.actions"

const m = vi.hoisted(() => ({ einMitglied: vi.fn() }))
vi.mock("./mitglieder.data", () => ({ einMitglied: m.einMitglied }))

const ID = "0b3c7a8e-1111-4222-8333-944455556666"

describe("mitgliedProfilLaden (PROJ-7 AC-31)", () => {
  beforeEach(() => m.einMitglied.mockReset())

  it("lädt das Profil zur geprüften ID", async () => {
    m.einMitglied.mockResolvedValue({ id: ID, vorname: "Lisa" })
    expect(await mitgliedProfilLaden(ID)).toMatchObject({ vorname: "Lisa" })
    expect(m.einMitglied).toHaveBeenCalledWith(ID)
  })

  it("fragt bei einer ungültigen ID gar nicht erst nach", async () => {
    expect(await mitgliedProfilLaden("'; drop table profiles; --")).toBeNull()
    expect(m.einMitglied).not.toHaveBeenCalled()
  })
})
