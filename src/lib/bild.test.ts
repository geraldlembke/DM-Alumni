// @vitest-environment node
import sharp from 'sharp'
import {
  BEITRAGSBILD_BREITE,
  beitragsbildAufbereiten,
  GRUPPENBILD_BREITE,
  GRUPPENBILD_HOEHE,
  gruppenbildAufbereiten,
  KeinBild,
  PROFILBILD_GROESSE,
  profilbildAufbereiten,
} from './bild'

vi.mock('server-only', () => ({}))

async function fotoMitGps(): Promise<ArrayBuffer> {
  const puffer = await sharp({ create: { width: 800, height: 600, channels: 3, background: '#e2001a' } })
    .jpeg()
    .withExif({ IFD0: { Make: 'Testkamera' }, IFD3: { GPSLatitudeRef: 'N', GPSLatitude: '49/1 29/1 0/1' } })
    .toBuffer()
  return puffer.buffer.slice(puffer.byteOffset, puffer.byteOffset + puffer.byteLength) as ArrayBuffer
}

describe('profilbildAufbereiten', () => {
  it('macht ein quadratisches WebP ohne GPS- und Kameradaten (AC-11, AC-14)', async () => {
    const eingabe = await fotoMitGps()
    expect((await sharp(Buffer.from(eingabe)).metadata()).exif).toBeDefined()

    const ergebnis = await sharp(await profilbildAufbereiten(eingabe)).metadata()
    expect(ergebnis.format).toBe('webp')
    expect([ergebnis.width, ergebnis.height]).toEqual([PROFILBILD_GROESSE, PROFILBILD_GROESSE])
    expect(ergebnis.exif).toBeUndefined()
    expect(ergebnis.xmp).toBeUndefined()
  })

  it('schneidet den gewählten Ausschnitt aus (AC-19)', async () => {
    // Left half red, right half black: a cut-out from the right half must come out black.
    const zweiFarben = await sharp({ create: { width: 800, height: 400, channels: 3, background: '#e2001a' } })
      .composite([{ input: { create: { width: 400, height: 400, channels: 3, background: '#000' } }, left: 400, top: 0 }])
      .png()
      .toBuffer()
    const eingabe = zweiFarben.buffer.slice(zweiFarben.byteOffset, zweiFarben.byteOffset + zweiFarben.byteLength) as ArrayBuffer
    const ergebnis = await profilbildAufbereiten(eingabe, { x: 450, y: 50, breite: 300, hoehe: 300 })
    const { dominant } = await sharp(ergebnis).stats()
    expect(dominant.r).toBeLessThan(40)
    expect((await sharp(ergebnis).metadata()).width).toBe(PROFILBILD_GROESSE)
  })

  it('lehnt Dateien ab, die kein erlaubtes Bild sind, egal wie sie heißen (EC-6)', async () => {
    const text = new TextEncoder().encode('kein Bild').buffer as ArrayBuffer
    await expect(profilbildAufbereiten(text)).rejects.toBeInstanceOf(KeinBild)
    const gif = await sharp({ create: { width: 10, height: 10, channels: 3, background: '#000' } }).gif().toBuffer()
    await expect(profilbildAufbereiten(gif.buffer.slice(gif.byteOffset, gif.byteOffset + gif.byteLength) as ArrayBuffer)).rejects.toBeInstanceOf(KeinBild)
  })
})

describe('beitragsbildAufbereiten', () => {
  it('verkleinert große Bilder auf 1600 px Breite, ohne Metadaten (PROJ-9 AC-14, AC-16)', async () => {
    const gross = await sharp({ create: { width: 3200, height: 1800, channels: 3, background: '#e2001a' } })
      .jpeg()
      .withExif({ IFD0: { Make: 'Testkamera' } })
      .toBuffer()
    const ergebnis = await sharp(await beitragsbildAufbereiten(gross.buffer.slice(gross.byteOffset, gross.byteOffset + gross.byteLength) as ArrayBuffer)).metadata()
    expect(ergebnis).toMatchObject({ format: 'webp', width: BEITRAGSBILD_BREITE, height: 900 })
    expect(ergebnis.exif).toBeUndefined()
  })

  it('vergrößert kleine Bilder nicht und lehnt Nicht-Bilder ab (EC-6)', async () => {
    const klein = await sharp({ create: { width: 400, height: 300, channels: 3, background: '#000' } }).png().toBuffer()
    expect((await sharp(await beitragsbildAufbereiten(klein.buffer.slice(klein.byteOffset, klein.byteOffset + klein.byteLength) as ArrayBuffer)).metadata()).width).toBe(400)
    await expect(beitragsbildAufbereiten(new TextEncoder().encode('nein').buffer as ArrayBuffer)).rejects.toBeInstanceOf(KeinBild)
  })

  it('schneidet den gewählten Ausschnitt aus und speichert nur ihn (PROJ-9 AC-18)', async () => {
    const quer = await sharp({ create: { width: 2000, height: 1000, channels: 3, background: '#e2001a' } }).jpeg().toBuffer()
    const roh = quer.buffer.slice(quer.byteOffset, quer.byteOffset + quer.byteLength) as ArrayBuffer
    expect(await sharp(await beitragsbildAufbereiten(roh, { x: 500, y: 0, breite: 1000, hoehe: 1000 })).metadata()).toMatchObject({ width: 1000, height: 1000 })
    // A cut-out wider than 1600 px is still made smaller.
    expect(await sharp(await beitragsbildAufbereiten(roh, { x: 0, y: 100, breite: 2000, hoehe: 800 })).metadata()).toMatchObject({ width: BEITRAGSBILD_BREITE, height: 640 })
  })
})

describe('gruppenbildAufbereiten (PROJ-7 AC-27, AC-28)', () => {
  it('macht ein 16:9-WebP mit 960 × 540 ohne GPS- und Kameradaten', async () => {
    const ergebnis = await sharp(await gruppenbildAufbereiten(await fotoMitGps())).metadata()
    expect(ergebnis.format).toBe('webp')
    expect([ergebnis.width, ergebnis.height]).toEqual([GRUPPENBILD_BREITE, GRUPPENBILD_HOEHE])
    expect(ergebnis.exif).toBeUndefined()
  })

  it('schneidet den gewählten Ausschnitt aus und lehnt Nicht-Bilder ab (EC-14)', async () => {
    const zweiFarben = await sharp({ create: { width: 1600, height: 450, channels: 3, background: '#e2001a' } })
      .composite([{ input: { create: { width: 800, height: 450, channels: 3, background: '#000' } }, left: 800, top: 0 }])
      .png()
      .toBuffer()
    const eingabe = zweiFarben.buffer.slice(zweiFarben.byteOffset, zweiFarben.byteOffset + zweiFarben.byteLength) as ArrayBuffer
    const { dominant } = await sharp(await gruppenbildAufbereiten(eingabe, { x: 800, y: 0, breite: 800, hoehe: 450 })).stats()
    expect(dominant.r).toBeLessThan(40)
    const text = new TextEncoder().encode('kein Bild').buffer as ArrayBuffer
    await expect(gruppenbildAufbereiten(text)).rejects.toBeInstanceOf(KeinBild)
  })
})
