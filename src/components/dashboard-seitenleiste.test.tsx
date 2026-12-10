import { render, screen, within } from "@testing-library/react"
import { DashboardSeitenleiste, istBereichAktiv } from "./dashboard-seitenleiste"

const pfad = vi.hoisted(() => ({ wert: "/dashboard" }))
vi.mock("next/navigation", () => ({ usePathname: () => pfad.wert }))

describe("DashboardSeitenleiste", () => {
  it("zeigt die fünf Einträge in fester Reihenfolge, ohne Profil oder Einstellungen (AC-11)", () => {
    render(<DashboardSeitenleiste />)
    const nav = screen.getByRole("navigation", { name: "Dashboard-Bereich" })
    const links = within(nav).getAllByRole("link")
    expect(links.map((l) => [l.textContent, l.getAttribute("href")])).toEqual([
      ["Übersicht", "/dashboard"],
      ["Mitglieder", "/dashboard/mitglieder"],
      ["Chats", "/dashboard/chats"],
      ["Gruppenchats", "/dashboard/gruppenchats"],
      ["Beiträge", "/dashboard/beitraege"],
    ])
  })

  it("markiert die aktuelle Unterseite für Screenreader, auch in einem einzelnen Chat (AC-13)", () => {
    pfad.wert = "/dashboard/chats/42"
    render(<DashboardSeitenleiste />)
    expect(screen.getByRole("link", { name: "Chats" })).toHaveAttribute("aria-current", "page")
    expect(screen.getByRole("link", { name: "Übersicht" })).not.toHaveAttribute("aria-current")
  })

  it("markiert „Beiträge“ auf allen Beitragsseiten (AC-16)", () => {
    for (const wert of ["/dashboard/beitraege", "/dashboard/beitraege/neu", "/dashboard/beitraege/7/bearbeiten"]) {
      pfad.wert = wert
      const { unmount } = render(<DashboardSeitenleiste />)
      expect(screen.getByRole("link", { name: "Beiträge" })).toHaveAttribute("aria-current", "page")
      unmount()
    }
  })

  it("markiert die Übersicht nur auf sich selbst", () => {
    expect(istBereichAktiv("/dashboard", "/dashboard")).toBe(true)
    expect(istBereichAktiv("/dashboard/mitglieder", "/dashboard")).toBe(false)
    expect(istBereichAktiv("/dashboard/gruppenchats", "/dashboard/chats")).toBe(false)
  })

  it("zeigt neben „Chats“ die Zahl ungelesener Chats (PROJ-7 AC-10)", () => {
    pfad.wert = "/dashboard"
    render(<DashboardSeitenleiste ungelesen={3} />)
    expect(screen.getByRole("link", { name: /Chats/ })).toHaveTextContent("3 ungelesen")
    expect(screen.getByRole("link", { name: /Gruppenchats/ })).not.toHaveTextContent("ungelesen")
  })

  describe("mobile Reiterleiste (BUG-8)", () => {
    // jsdom has no layout: give the tab row the widths of a 360 px phone (5 tabs ≈ 656 px).
    const scrollLeft = new WeakMap<Element, number>()
    const original = {
      clientWidth: Object.getOwnPropertyDescriptor(Element.prototype, "clientWidth")!,
      scrollWidth: Object.getOwnPropertyDescriptor(Element.prototype, "scrollWidth")!,
      scrollLeft: Object.getOwnPropertyDescriptor(Element.prototype, "scrollLeft")!,
      offsetLeft: Object.getOwnPropertyDescriptor(HTMLElement.prototype, "offsetLeft")!,
      offsetWidth: Object.getOwnPropertyDescriptor(HTMLElement.prototype, "offsetWidth")!,
    }
    const istListe = (el: Element) => el.tagName === "UL"
    const index = (el: Element) => {
      const li = el.closest("li")
      return li ? Array.from(li.parentElement!.children).indexOf(li) : 0
    }
    const scrollSpy = vi.fn()
    const originalScrollTo = window.scrollTo
    const originalScrollIntoView = Element.prototype.scrollIntoView

    beforeEach(() => {
      Object.defineProperty(Element.prototype, "clientWidth", { configurable: true, get() { return istListe(this) ? 360 : 0 } })
      Object.defineProperty(Element.prototype, "scrollWidth", { configurable: true, get() { return istListe(this) ? 656 : 0 } })
      Object.defineProperty(Element.prototype, "scrollLeft", {
        configurable: true,
        get() { return scrollLeft.get(this) ?? 0 },
        set(v: number) { scrollLeft.set(this, v) },
      })
      Object.defineProperty(HTMLElement.prototype, "offsetLeft", { configurable: true, get() { return 16 + index(this) * 126 } })
      Object.defineProperty(HTMLElement.prototype, "offsetWidth", { configurable: true, get() { return 120 } })
      window.scrollTo = scrollSpy as unknown as typeof window.scrollTo
      Element.prototype.scrollIntoView = scrollSpy
    })
    afterEach(() => {
      for (const [name, d] of Object.entries(original)) {
        Object.defineProperty(name.startsWith("offset") ? HTMLElement.prototype : Element.prototype, name, d)
      }
      window.scrollTo = originalScrollTo
      Element.prototype.scrollIntoView = originalScrollIntoView
      scrollSpy.mockReset()
    })

    it("scrollt den aktiven Reiter ins Bild, ohne die Seite zu bewegen", () => {
      pfad.wert = "/dashboard/beitraege"
      render(<DashboardSeitenleiste />)
      const liste = screen.getByRole("list")
      const link = screen.getByRole("link", { name: "Beiträge" })
      const links = link.offsetLeft
      expect(liste.scrollLeft).toBeGreaterThan(0)
      expect(links).toBeGreaterThanOrEqual(liste.scrollLeft)
      expect(links + link.offsetWidth).toBeLessThanOrEqual(liste.scrollLeft + liste.clientWidth)
      expect(scrollSpy).not.toHaveBeenCalled()
    })

    it("zeigt am Rand einen Verlauf, solange weitere Reiter daneben liegen", () => {
      pfad.wert = "/dashboard"
      const { container } = render(<DashboardSeitenleiste />)
      expect(container.querySelector('[data-wisch-hinweis="rechts"]')).not.toHaveClass("opacity-0")
      expect(container.querySelector('[data-wisch-hinweis="links"]')).toHaveClass("opacity-0")
    })
  })
})
