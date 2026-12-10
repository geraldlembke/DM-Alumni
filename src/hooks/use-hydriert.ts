import * as React from "react"

const keinAbo = () => () => {}

/**
 * false in the server HTML and during hydration, true once React runs in the browser. A submit button
 * disabled until then cannot send a form natively before its JavaScript handler exists.
 */
export function useHydriert() {
  return React.useSyncExternalStore(
    keinAbo,
    () => true,
    () => false
  )
}
