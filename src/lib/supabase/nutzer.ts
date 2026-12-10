// The logged-in account as the shell needs it (id and e-mail), read from the verified token.
// The proxy has just refreshed the session, so getClaims needs no extra network call.
import 'server-only'
import { createClient } from './server'

export type AngemeldeterNutzer = { id: string; email: string }

export async function angemeldeterNutzer(): Promise<AngemeldeterNutzer | null> {
  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()
  const claims = data?.claims
  if (!claims?.sub) return null
  return { id: claims.sub, email: typeof claims.email === 'string' ? claims.email : '' }
}
