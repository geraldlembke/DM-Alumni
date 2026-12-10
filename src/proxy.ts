// Request-level access check (the first of two; RLS in the database is the second, AC-6/AC-7).
import { NextResponse, type NextRequest } from 'next/server'
import { entscheideWeiterleitung } from '@/features/konto/konto.rules'
import { aktualisiereSitzung } from '@/lib/supabase/session'

export async function proxy(request: NextRequest) {
  const { response, eingeloggt } = await aktualisiereSitzung(request)
  const weiterleitung = entscheideWeiterleitung(request.nextUrl.pathname, request.nextUrl.search, eingeloggt)
  if (!weiterleitung) return response

  const ziel = NextResponse.redirect(new URL(weiterleitung.ziel, request.url))
  // Keep refreshed session cookies on the redirect as well.
  response.cookies.getAll().forEach((cookie) => ziel.cookies.set(cookie))
  return ziel
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'],
}
