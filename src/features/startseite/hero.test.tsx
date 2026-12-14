import { render, screen } from "@testing-library/react"
import { Hero } from "./hero"
import { hero } from "./startseite.content"

describe("Hero", () => {
  // jsdom cannot play media.
  beforeEach(() => {
    vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue()
    vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {})
  })
  afterEach(() => vi.restoreAllMocks())

  it("hat genau eine h1 mit digital.connect, die Screenreader als ganzen Satz lesen", () => {
    render(<Hero />)
    const h1 = screen.getAllByRole("heading", { level: 1 })
    expect(h1).toHaveLength(1)
    expect(h1[0]).toHaveAccessibleName(hero.titel)
    expect(h1[0]).toHaveTextContent("digital.connect")
  })

  it("hat keine Meta-Zeile über der Überschrift", () => {
    render(<Hero />)
    expect(screen.queryByText("Digitale Medien")).toBeNull()
    expect(screen.queryByText("MMK · MPG")).toBeNull()
  })

  it("hat nur den Button Profil anlegen, der zur Registrierung führt", () => {
    render(<Hero />)
    const links = screen.getAllByRole("link")
    expect(links).toHaveLength(1)
    expect(links[0]).toHaveAccessibleName("Profil anlegen")
    expect(links[0]).toHaveAttribute("href", "/registrieren")
  })

  it("zeigt ein beschriebenes Video ohne Ton, das von selbst startet, und keine Karten mit Einblicken (AC-18)", () => {
    const { container } = render(<Hero />)
    const video = screen.getByLabelText(hero.videoBeschreibung)
    expect(video.tagName).toBe("VIDEO")
    expect((video as HTMLVideoElement).muted).toBe(true)
    expect(HTMLMediaElement.prototype.play).toHaveBeenCalled()
    expect(container.querySelector("[aria-hidden='true'] p, [data-demo]")).toBeNull()
    expect(container.textContent).not.toMatch(/Demo|Tom|Praktikum/)
  })

  it("lässt sich jederzeit anhalten und startet nicht bei reduzierter Bewegung (AC-18)", () => {
    window.matchMedia = vi.fn().mockReturnValue({ matches: true }) as unknown as typeof window.matchMedia
    render(<Hero />)
    expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled()
    expect(screen.getByRole("button", { name: "Video abspielen" })).toBeInTheDocument()
  })

  it("startet nicht von selbst bei Datensparmodus oder langsamer Verbindung", () => {
    Object.defineProperty(window.navigator, "connection", {
      configurable: true,
      value: { saveData: true, effectiveType: "4g" },
    })
    render(<Hero />)
    expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled()
    expect(screen.getByRole("button", { name: "Video abspielen" })).toBeInTheDocument()
    Object.defineProperty(window.navigator, "connection", { configurable: true, value: undefined })
  })
})
