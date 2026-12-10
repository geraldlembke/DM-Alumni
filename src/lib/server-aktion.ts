// A Server Action is a network request. When it fails in transit – offline, server unreachable, a
// deployment in between (409 "action not found"), an expired session that ends in an error – the
// promise rejects. Without a catch React hands that to the nearest error boundary and the form with
// everything typed into it is gone (PROJ-2 BUG-9, PROJ-4 BUG-3, PROJ-9 BUG-3). These two helpers turn
// such a rejection into the ordinary error state the form already shows, so the inputs stay.

export const VERBINDUNGSFEHLER = "Keine Verbindung – deine Eingaben sind noch da. Bitte versuch es noch einmal."

/** The shape every action state in this app shares. */
type AktionsZustand = { status: string; meldung?: string }

/**
 * redirect() and notFound() are Next's control flow, not failures: they carry a digest starting with
 * NEXT_ (NEXT_REDIRECT, NEXT_HTTP_ERROR_FALLBACK) and must reach Next unchanged. Checked here instead
 * of with unstable_rethrow so the helpers do not depend on how a test mocks next/navigation.
 */
export function weiterwerfen(fehler: unknown) {
  const digest = typeof fehler === "object" && fehler !== null && "digest" in fehler ? fehler.digest : undefined
  if (typeof digest === "string" && digest.startsWith("NEXT_")) throw fehler
}

/** The error state for a failed call. Every other field of the action states is optional. */
function verbindungsfehler<Z extends AktionsZustand>(vorher?: Z): Z {
  return { ...vorher, status: "fehler", meldung: VERBINDUNGSFEHLER } as Z
}

/**
 * Wraps an action for `useActionState`: a failed request becomes an error state with
 * {@link VERBINDUNGSFEHLER}; the previous state (e.g. the entered e-mail) is kept.
 */
export function abgesichert<Z extends AktionsZustand, A extends unknown[]>(
  aktion: (vorher: Z, ...rest: A) => Promise<Z>
): (vorher: Z, ...rest: A) => Promise<Z> {
  return async (vorher, ...rest) => {
    try {
      return await aktion(vorher, ...rest)
    } catch (fehler) {
      weiterwerfen(fehler)
      return verbindungsfehler(vorher)
    }
  }
}

/** For a direct action call (e.g. inside `startTransition`): a failed request returns an error state. */
export async function sicherAufrufen<Z extends AktionsZustand>(aufruf: () => Promise<Z>): Promise<Z> {
  try {
    return await aufruf()
  } catch (fehler) {
    weiterwerfen(fehler)
    return verbindungsfehler<Z>()
  }
}
