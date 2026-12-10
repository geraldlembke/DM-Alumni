// Guards against a secret key in NEXT_PUBLIC_SUPABASE_ANON_KEY. A secret (service_role / sb_secret_)
// key there skips CAPTCHA and Row Level Security, and anything NEXT_PUBLIC_ may reach the browser.

function rolleAusJwt(schluessel: string) {
  const teile = schluessel.split('.')
  if (teile.length !== 3) return null
  try {
    const inhalt = JSON.parse(atob(teile[1].replace(/-/g, '+').replace(/_/g, '/')))
    return typeof inhalt.role === 'string' ? inhalt.role : null
  } catch {
    return null
  }
}

export function oeffentlicherSchluessel(schluessel: string | undefined) {
  if (!schluessel) throw new Error('NEXT_PUBLIC_SUPABASE_ANON_KEY fehlt in .env.local')
  if (schluessel.startsWith('sb_secret_') || rolleAusJwt(schluessel) === 'service_role') {
    throw new Error(
      'NEXT_PUBLIC_SUPABASE_ANON_KEY enthält einen geheimen Schlüssel. Dort gehört der öffentliche Schlüssel hin (anon bzw. sb_publishable_), der geheime nur in SUPABASE_SERVICE_ROLE_KEY.'
    )
  }
  return schluessel
}
