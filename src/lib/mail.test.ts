import { mailSenden, meldungMailSenden } from './mail'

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

const meldung = { gemeldet: 'Max Muster (abc)', gemeldetVon: 'Erika Beispiel (def)', chat: 'ghi', zeitpunkt: '10.12.2026, 09:15', grund: 'Grund: …' }

describe('meldungMailSenden', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  it('sendet ohne eingerichteten Dienst nichts und protokolliert nur den Chat (AC-23, bis zum Livegang)', async () => {
    vi.stubEnv('BREVO_API_KEY', '')
    const holen = vi.fn()
    vi.stubGlobal('fetch', holen)
    const log = vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect(await meldungMailSenden(meldung)).toBe('nur_protokolliert')
    expect(holen).not.toHaveBeenCalled()
    expect(log.mock.calls.at(-1)![0]).toContain('ghi')
    expect(log.mock.calls.at(-1)![0]).not.toContain('Grund')
  })

  it('schickt die Meldung über die Brevo-Vorlage an alle Moderations-Adressen', async () => {
    vi.stubEnv('BREVO_API_KEY', 'xkeysib-test')
    vi.stubEnv('MAIL_ABSENDER', 'dhbw@gerald-lembke.de')
    vi.stubEnv('MODERATION_EMAIL', 'mod1@example.org, mod2@example.org')
    vi.stubEnv('BREVO_MELDUNG_TEMPLATE_ID', '228')
    const holen = vi.fn().mockResolvedValue({ ok: true })
    vi.stubGlobal('fetch', holen)
    expect(await meldungMailSenden(meldung)).toBe('gesendet')
    const [, optionen] = holen.mock.calls[0]!
    const body = JSON.parse(optionen.body)
    expect(body.templateId).toBe(228)
    expect(body.to).toEqual([{ email: 'mod1@example.org' }, { email: 'mod2@example.org' }])
    expect(body.params).toMatchObject({ GEMELDET: meldung.gemeldet, CHAT: 'ghi', GRUND: meldung.grund })
  })

  it('meldet einen Fehler, wenn Brevo ablehnt', async () => {
    vi.stubEnv('BREVO_API_KEY', 'xkeysib-test')
    vi.stubEnv('MAIL_ABSENDER', 'dhbw@gerald-lembke.de')
    vi.stubEnv('MODERATION_EMAIL', 'mod@example.org')
    vi.stubEnv('BREVO_MELDUNG_TEMPLATE_ID', '228')
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 401 }))
    await expect(meldungMailSenden(meldung)).rejects.toThrow('401')
  })
})
