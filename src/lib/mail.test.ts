import { mailSenden } from './mail'

vi.mock('server-only', () => ({}))

const mail = { an: 'mod@example.org', betreff: 'Neue Meldung', text: 'Grund: …' }

describe('mailSenden', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  it('sendet ohne eingerichteten Dienst nichts und protokolliert nur den Betreff (AC-23, bis zum Livegang)', async () => {
    vi.stubEnv('BREVO_API_KEY', '')
    const holen = vi.fn()
    vi.stubGlobal('fetch', holen)
    const log = vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect(await mailSenden(mail)).toBe('nur_protokolliert')
    expect(holen).not.toHaveBeenCalled()
    expect(log.mock.calls[0]![0]).toContain('Neue Meldung')
    expect(log.mock.calls[0]![0]).not.toContain('Grund')
  })

  it('schickt die Mail mit Schlüssel über Brevo', async () => {
    vi.stubEnv('BREVO_API_KEY', 'xkeysib-test')
    vi.stubEnv('MAIL_ABSENDER', 'noreply@digital.connect')
    const holen = vi.fn().mockResolvedValue({ ok: true })
    vi.stubGlobal('fetch', holen)
    expect(await mailSenden(mail)).toBe('gesendet')
    const [adresse, optionen] = holen.mock.calls[0]!
    expect(adresse).toBe('https://api.brevo.com/v3/smtp/email')
    expect(optionen.headers['api-key']).toBe('xkeysib-test')
    expect(JSON.parse(optionen.body)).toMatchObject({ to: [{ email: 'mod@example.org' }], subject: 'Neue Meldung' })
  })

  it('meldet einen Fehler, wenn Brevo ablehnt', async () => {
    vi.stubEnv('BREVO_API_KEY', 'xkeysib-test')
    vi.stubEnv('MAIL_ABSENDER', 'noreply@digital.connect')
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 401 }))
    await expect(mailSenden(mail)).rejects.toThrow('401')
  })
})
