import { abmelden } from "./abmelden"

const signOut = vi.hoisted(() => vi.fn())
vi.mock("./server", () => ({ createClient: async () => ({ auth: { signOut } }) }))
vi.mock("next/navigation", () => ({
  redirect: (ziel: string) => {
    throw new Error(`REDIRECT:${ziel}`)
  },
}))

describe("abmelden", () => {
  it("beendet die Sitzung und führt mit Hinweis zur Startseite (AC-7)", async () => {
    signOut.mockResolvedValue({ error: null })
    await expect(abmelden()).rejects.toThrow("REDIRECT:/?hinweis=abgemeldet")
    expect(signOut).toHaveBeenCalled()
  })
})
