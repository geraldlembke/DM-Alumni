// Refreshes the Supabase session on every request (called from src/proxy.ts) and tells the caller
// whether someone is logged in. Without this, an expired token would log members out at random.
import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { oeffentlicherSchluessel } from './schluessel'

export async function aktualisiereSitzung(request: NextRequest) {
  let response = NextResponse.next({ request })
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    oeffentlicherSchluessel(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY),
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          response = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options))
        },
      },
    }
  )
  // getClaims verifies the token and refreshes an expired one, writing the new cookies.
  const { data } = await supabase.auth.getClaims()
  return { response, eingeloggt: Boolean(data?.claims?.sub) }
}
