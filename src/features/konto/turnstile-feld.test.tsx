import * as React from "react"
import { act, fireEvent, render, screen } from "@testing-library/react"
import { TurnstileFeld } from "./turnstile-feld"

const widget = vi.hoisted(() => ({ props: {} as Record<string, () => void>, reset: vi.fn() }))

vi.mock("@marsidev/react-turnstile", () => ({
  Turnstile: React.forwardRef(function Turnstile(props: Record<string, () => void>, ref) {
    widget.props = props
    React.useImperativeHandle(ref, () => ({ reset: widget.reset }))
    return <div data-testid="turnstile" />
  }),
}))

describe("TurnstileFeld", () => {
  it("meldet Bereitschaft erst nach erfolgreicher Prüfung (AC-11)", () => {
    const onBereit = vi.fn()
    render(<TurnstileFeld onBereit={onBereit} />)
    act(() => widget.props.onSuccess())
    expect(onBereit).toHaveBeenLastCalledWith(true)
  })

  it("erklärt einen Fehler des Bot-Schutzes, statt still zu hängen, und lässt es erneut versuchen", () => {
    const onBereit = vi.fn()
    render(<TurnstileFeld onBereit={onBereit} />)
    act(() => widget.props.onError())
    expect(onBereit).toHaveBeenLastCalledWith(false)
    expect(screen.getByRole("alert")).toHaveTextContent("Der Bot-Schutz konnte dich nicht prüfen")
    fireEvent.click(screen.getByRole("button", { name: "Erneut versuchen" }))
    expect(widget.reset).toHaveBeenCalled()
    expect(screen.queryByRole("alert")).toBeNull()
  })
})
