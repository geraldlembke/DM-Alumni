import { kontoLoeschen } from "./konto.data"

const mocks = vi.hoisted(() => ({
  getUser: vi.fn(),
  maybeSingle: vi.fn(),
  eq: vi.fn(),
  deleteUser: vi.fn(),
  list: vi.fn(),
  remove: vi.fn(),
}))

vi.mock("server-only", () => ({}))
vi.mock("@/lib/supabase/profilfoto", () => ({ FOTO_BUCKET: "profilfotos", BEITRAGSBILD_BUCKET: "beitragsbilder" }))
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    auth: { getUser: mocks.getUser },
    from: () => ({ select: () => ({ eq: (...args: unknown[]) => { mocks.eq(...args); return { maybeSingle: mocks.maybeSingle } } }) }),
  }),
}))
vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: () => ({
    auth: { admin: { deleteUser: mocks.deleteUser } },
    storage: { from: () => ({ list: mocks.list, remove: mocks.remove }) },
  }),
}))

const nutzer = {
  id: "u-1",
  email: "lea@web.de",
  created_at: "2026-11-13T10:00:00Z",
  email_confirmed_at: "2026-11-13T10:05:00Z",
  last_sign_in_at: "2026-11-13T11:00:00Z",
}

describe("konto.data", () => {
  beforeEach(() => {
    Object.values(mocks).forEach((m) => m.mockReset())
    mocks.list.mockResolvedValue({ data: [], error: null })
    mocks.remove.mockResolvedValue({ error: null })
  })

  it("löscht genau das übergebene Konto (AC-13)", async () => {
    mocks.deleteUser.mockResolvedValue({ error: null })
    await kontoLoeschen("u-1")
    expect(mocks.deleteUser).toHaveBeenCalledWith("u-1")
  })

  it("löscht vor dem Konto die Profilfotos des Mitglieds (PROJ-4 AC-16, EC-7)", async () => {
    mocks.list.mockResolvedValue({ data: [{ name: "a.webp" }, { name: "b.webp" }], error: null })
    mocks.deleteUser.mockResolvedValue({ error: null })
    await kontoLoeschen("u-1")
    expect(mocks.list).toHaveBeenCalledWith("u-1", expect.anything())
    expect(mocks.remove).toHaveBeenCalledWith(["u-1/a.webp", "u-1/b.webp"])
    expect(mocks.remove.mock.invocationCallOrder[0]).toBeLessThan(mocks.deleteUser.mock.invocationCallOrder[0]!)
  })

  it("löscht auch mehr als 100 Dateien je Ordner (BUG-8)", async () => {
    // Like storage-js: without a limit only the first 100 entries come back.
    const alle = Array.from({ length: 250 }, (_, i) => ({ name: `f${i}.webp` }))
    mocks.list.mockImplementation(async (_pfad: string, optionen?: { limit?: number; offset?: number }) => {
      const ab = optionen?.offset ?? 0
      return { data: alle.slice(ab, ab + (optionen?.limit ?? 100)), error: null }
    })
    mocks.deleteUser.mockResolvedValue({ error: null })
    await kontoLoeschen("u-1")
    const geloescht = mocks.remove.mock.calls.flatMap(([pfade]) => pfade as string[])
    // Two buckets, each with the same 250 files.
    expect(geloescht).toHaveLength(500)
    expect(new Set(geloescht).size).toBe(250)
  })

  it("löscht das Konto nicht, wenn die Fotos nicht gelöscht werden können", async () => {
    mocks.list.mockResolvedValue({ data: [{ name: "a.webp" }], error: null })
    mocks.remove.mockResolvedValue({ error: { message: "nope" } })
    await expect(kontoLoeschen("u-1")).rejects.toThrow("Fotos nicht löschbar")
    expect(mocks.deleteUser).not.toHaveBeenCalled()
  })

  it("wirft, wenn das Löschen scheitert", async () => {
    mocks.deleteUser.mockResolvedValue({ error: { message: "nope" } })
    await expect(kontoLoeschen("u-1")).rejects.toThrow("Konto nicht löschbar")
  })
})
