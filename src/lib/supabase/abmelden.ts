'use server'

// Logout for the whole app (header, mobile menu, account page). Lives in lib because shared
// components must not import feature modules.
import { redirect } from 'next/navigation'
import { createClient } from './server'

export async function abmelden() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/?hinweis=abgemeldet')
}
