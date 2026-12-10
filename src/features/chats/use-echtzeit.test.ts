import { renderHook } from "@testing-library/react"
import { useEchtzeit } from "./use-echtzeit"

const m = vi.hoisted(() => ({
  on: vi.fn(),
  subscribe: vi.fn(),
  removeChannel: vi.fn(),
  channel: vi.fn(),
  zustand: undefined as undefined | ((s: string) => void),
  ereignis: undefined as undefined | ((e: { new: unknown }) => void),
}))

vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({ channel: m.channel, removeChannel: m.removeChannel }),
}))

beforeEach(() => {
  Object.values(m).forEach((f) => typeof f === "function" && "mockReset" in f && f.mockReset())
  const kanal = {
    on: (...args: unknown[]) => {
      m.on(...args)
      m.ereignis = args[2] as (e: { new: unknown }) => void
      return kanal
    },
    subscribe: (rueckruf: (s: string) => void) => {
      m.zustand = rueckruf
      return kanal
    },
  }
  m.channel.mockReturnValue(kanal)
})

describe("useEchtzeit", () => {
  it("hört nur auf neue Nachrichten des geöffneten Chats und meldet sie (AC-4)", () => {
    const beiNachricht = vi.fn()
    renderHook(() => useEchtzeit({ chatId: "c-1", beiNachricht }))
    expect(m.on).toHaveBeenCalledWith(
      "postgres_changes",
      { event: "INSERT", schema: "public", table: "nachrichten", filter: "chat_id=eq.c-1" },
      expect.any(Function)
    )
    m.ereignis!({ new: { id: 7, text: "Hallo" } })
    expect(beiNachricht).toHaveBeenCalledWith({ id: 7, text: "Hallo" })
  })

  it("lädt nach einem Verbindungsabbruch nach, aber nicht beim ersten Verbinden (EC-6)", () => {
    const nachWiederverbinden = vi.fn()
    renderHook(() => useEchtzeit({ chatId: "c-1", beiNachricht: vi.fn(), nachWiederverbinden }))
    m.zustand!("SUBSCRIBED")
    expect(nachWiederverbinden).not.toHaveBeenCalled()
    m.zustand!("CHANNEL_ERROR")
    m.zustand!("SUBSCRIBED")
    expect(nachWiederverbinden).toHaveBeenCalledTimes(1)
  })

  it("meldet sich beim Verlassen wieder ab", () => {
    const { unmount } = renderHook(() => useEchtzeit({ chatId: "c-1", beiNachricht: vi.fn() }))
    unmount()
    expect(m.removeChannel).toHaveBeenCalled()
  })
})
