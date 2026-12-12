import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import { Link } from 'react-router-dom'
import Lanyard from '../components/Lanyard/Lanyard'
import '../css/Carnet.css'

const CARD_W = 1024
const CARD_H = 1440
const INK = '#0a0a0a'
const MUTED = '#6b6b6b'
const TITLE_FONT = "'American Captain', 'Arial Narrow', sans-serif"
const TEXT_FONT = "'Rethink Sans', Arial, sans-serif"

let fontsPromise: Promise<void> | null = null
let logoPromise: Promise<HTMLImageElement | null> | null = null

function ensureFonts(): Promise<void> {
  if (!fontsPromise) {
    if (typeof document === 'undefined' || !document.fonts) {
      fontsPromise = Promise.resolve()
    } else {
      fontsPromise = Promise.all([
        document.fonts.load(`170px ${TITLE_FONT}`),
        document.fonts.load(`600 30px ${TEXT_FONT}`),
      ])
        .then(() => undefined)
        .catch(() => undefined)
    }
  }
  return fontsPromise
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('No se pudo cargar la imagen.'))
    image.src = src
  })
}

function loadLogo(): Promise<HTMLImageElement | null> {
  if (!logoPromise) {
    logoPromise = loadImage('/img/fgs.png').catch(() => null)
  }
  return logoPromise
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const radius = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.arcTo(x + w, y, x + w, y + h, radius)
  ctx.arcTo(x + w, y + h, x, y + h, radius)
  ctx.arcTo(x, y + h, x, y, radius)
  ctx.arcTo(x, y, x + w, y, radius)
  ctx.closePath()
}

function drawTracked(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  tracking: number,
) {
  const chars = Array.from(text)
  const widths = chars.map((char) => ctx.measureText(char).width)
  const total = widths.reduce((sum, width) => sum + width, 0) + tracking * Math.max(0, chars.length - 1)
  let cursor = x - total / 2
  const previous = ctx.textAlign
  ctx.textAlign = 'left'
  chars.forEach((char, index) => {
    ctx.fillText(char, cursor, y)
    cursor += widths[index] + tracking
  })
  ctx.textAlign = previous
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/).filter(Boolean)
  const lines: string[] = []
  let line = ''
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word
    if (ctx.measureText(candidate).width > maxWidth && line) {
      lines.push(line)
      line = word
    } else {
      line = candidate
    }
  }
  if (line) lines.push(line)
  return lines.length ? lines : ['']
}

function hashString(value: string): number {
  let hash = 2166136261
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return '?'
  const first = parts[0][0] ?? ''
  const last = parts.length > 1 ? parts[parts.length - 1][0] ?? '' : ''
  return `${first}${last}`.toUpperCase() || '?'
}

function drawBackground(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, CARD_W, CARD_H)

  const glow = ctx.createRadialGradient(CARD_W / 2, 260, 40, CARD_W / 2, 260, 820)
  glow.addColorStop(0, 'rgba(0, 0, 0, 0.05)')
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, CARD_W, CARD_H)

  ctx.strokeStyle = 'rgba(0, 0, 0, 0.035)'
  ctx.lineWidth = 1
  for (let i = -CARD_H; i < CARD_W; i += 52) {
    ctx.beginPath()
    ctx.moveTo(i, 0)
    ctx.lineTo(i + CARD_H, CARD_H)
    ctx.stroke()
  }
}

function drawSlot(ctx: CanvasRenderingContext2D) {
  roundRect(ctx, CARD_W / 2 - 130, 56, 260, 46, 23)
  ctx.fillStyle = INK
  ctx.fill()
}

function drawDivider(ctx: CanvasRenderingContext2D, cx: number, y: number, width: number) {
  const gradient = ctx.createLinearGradient(cx - width / 2, y, cx + width / 2, y)
  gradient.addColorStop(0, 'rgba(10, 10, 10, 0)')
  gradient.addColorStop(0.5, 'rgba(10, 10, 10, 0.7)')
  gradient.addColorStop(1, 'rgba(10, 10, 10, 0)')
  ctx.fillStyle = gradient
  ctx.fillRect(cx - width / 2, y, width, 2)
}

function drawInitialsAvatar(
  ctx: CanvasRenderingContext2D,
  name: string,
  cx: number,
  cy: number,
  r: number,
) {
  const gradient = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r)
  gradient.addColorStop(0, '#f4f4f4')
  gradient.addColorStop(1, '#e4e4e4')
  ctx.fillStyle = gradient
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2)
  ctx.fillStyle = INK
  ctx.font = `${Math.round(r * 0.9)}px ${TITLE_FONT}`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(initialsOf(name), cx, cy + r * 0.06)
  ctx.textBaseline = 'alphabetic'
  ctx.textAlign = 'left'
}

async function drawPhoto(
  ctx: CanvasRenderingContext2D,
  photoUrl: string | null,
  name: string,
  cx: number,
  cy: number,
  r: number,
) {
  ctx.save()
  ctx.beginPath()
  ctx.arc(cx, cy, r + 10, 0, Math.PI * 2)
  ctx.fillStyle = 'rgba(0, 0, 0, 0.06)'
  ctx.fill()
  ctx.lineWidth = 8
  ctx.strokeStyle = INK
  ctx.stroke()

  ctx.beginPath()
  ctx.arc(cx, cy, r, 0, Math.PI * 2)
  ctx.clip()

  let drawn = false
  if (photoUrl) {
    try {
      const image = await loadImage(photoUrl)
      const size = Math.min(image.width, image.height)
      const sx = (image.width - size) / 2
      const sy = (image.height - size) / 2
      ctx.drawImage(image, sx, sy, size, size, cx - r, cy - r, r * 2, r * 2)
      drawn = true
    } catch {
      drawn = false
    }
  }
  if (!drawn) drawInitialsAvatar(ctx, name, cx, cy, r)
  ctx.restore()
}

function drawPill(ctx: CanvasRenderingContext2D, text: string, cx: number, cy: number) {
  ctx.save()
  ctx.font = `600 26px ${TEXT_FONT}`
  const tracking = 4
  const chars = Array.from(text)
  const widths = chars.map((char) => ctx.measureText(char).width)
  const textWidth = widths.reduce((sum, width) => sum + width, 0) + tracking * Math.max(0, chars.length - 1)
  const width = textWidth + 68
  const height = 56
  roundRect(ctx, cx - width / 2, cy - height / 2, width, height, height / 2)
  ctx.fillStyle = INK
  ctx.fill()
  ctx.fillStyle = '#ffffff'
  drawTracked(ctx, text, cx, cy + 9, tracking)
  ctx.restore()
}

function drawBarcode(ctx: CanvasRenderingContext2D, seed: string, cx: number, y: number) {
  const hash = hashString(seed || 'forger')
  const bars = 48
  const totalWidth = 460
  const height = 46
  const gap = totalWidth / bars
  let x = cx - totalWidth / 2
  ctx.fillStyle = 'rgba(10, 10, 10, 0.8)'
  for (let index = 0; index < bars; index += 1) {
    const bit = (hash >> (index % 24)) & 1
    const width = (bit ? 0.6 : 0.28) * gap
    if ((index + (hash % 3)) % 5 !== 0) {
      ctx.fillRect(x + (gap - width) / 2, y, width, height)
    }
    x += gap
  }
}

async function buildFrontImage(name: string, photoUrl: string | null): Promise<string> {
  await ensureFonts()
  const canvas = document.createElement('canvas')
  canvas.width = CARD_W
  canvas.height = CARD_H
  const ctx = canvas.getContext('2d')
  if (!ctx) return ''

  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'
  drawBackground(ctx)
  drawSlot(ctx)

  const logo = await loadLogo()
  if (logo) {
    const logoWidth = 560
    const logoHeight = (logoWidth * logo.height) / logo.width
    ctx.drawImage(logo, (CARD_W - logoWidth) / 2, 140, logoWidth, logoHeight)
  }

  ctx.fillStyle = INK
  ctx.font = `600 30px ${TEXT_FONT}`
  drawTracked(ctx, 'GAME SHOW 26 · NOMINACIONES', CARD_W / 2, 500, 7)

  drawDivider(ctx, CARD_W / 2, 545, 620)

  await drawPhoto(ctx, photoUrl, name, CARD_W / 2, 800, 245)

  const displayName = (name.trim() || 'Invitado').toUpperCase()
  ctx.fillStyle = INK
  ctx.font = `88px ${TITLE_FONT}`
  const lines = wrapLines(ctx, displayName, 820).slice(0, 2)
  const nameStart = 1130
  const lineHeight = 86
  lines.forEach((line, index) => ctx.fillText(line, CARD_W / 2, nameStart + index * lineHeight))

  const pillY = nameStart + (lines.length - 1) * lineHeight + 86
  drawPill(ctx, 'INVITADO', CARD_W / 2, pillY)

  const barcodeY = Math.min(pillY + 62, 1330)
  drawBarcode(ctx, name || 'forger', CARD_W / 2, barcodeY)

  ctx.fillStyle = MUTED
  ctx.font = `500 20px ${TEXT_FONT}`
  drawTracked(ctx, 'SOLO PARA DIVERSIÓN · NO ES UN DOCUMENTO OFICIAL', CARD_W / 2, CARD_H - 44, 3)

  return canvas.toDataURL('image/png')
}

async function buildBackImage(): Promise<string> {
  await ensureFonts()
  const canvas = document.createElement('canvas')
  canvas.width = CARD_W
  canvas.height = CARD_H
  const ctx = canvas.getContext('2d')
  if (!ctx) return ''

  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'
  drawBackground(ctx)

  const logo = await loadLogo()
  if (logo) {
    const logoWidth = 620
    const logoHeight = (logoWidth * logo.height) / logo.width
    ctx.drawImage(logo, (CARD_W - logoWidth) / 2, 300, logoWidth, logoHeight)
  }

  ctx.fillStyle = INK
  ctx.font = `64px ${TITLE_FONT}`
  ctx.fillText('GAME SHOW 26', CARD_W / 2, 760)

  drawDivider(ctx, CARD_W / 2, 830, 560)

  ctx.fillStyle = INK
  ctx.font = `600 30px ${TEXT_FONT}`
  drawTracked(ctx, 'NOMINACIONES · EDICIÓN 2026', CARD_W / 2, 900, 6)

  drawPill(ctx, 'CARNET DE EVENTO', CARD_W / 2, 1010)

  ctx.fillStyle = MUTED
  ctx.font = `500 24px ${TEXT_FONT}`
  ctx.fillText('Este carnet es solo para diversión.', CARD_W / 2, 1160)
  ctx.fillText('No es un documento oficial.', CARD_W / 2, 1202)

  ctx.fillStyle = INK
  ctx.font = `48px ${TITLE_FONT}`
  ctx.fillText('VIVE LO ÉPICO', CARD_W / 2, 1330)

  return canvas.toDataURL('image/png')
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export default function Carnet() {
  const [name, setName] = useState('')
  const [photoUrl, setPhotoUrl] = useState<string | null>(null)
  const [frontImage, setFrontImage] = useState('')
  const [backImage, setBackImage] = useState('')
  const [error, setError] = useState('')
  const [exportMode, setExportMode] = useState<'card' | 'scene'>('card')
  const fileInputRef = useRef<HTMLInputElement>(null)
  const stageRef = useRef<HTMLElement>(null)

  useEffect(() => {
    let alive = true
    const timer = window.setTimeout(() => {
      void buildFrontImage(name, photoUrl).then((url) => {
        if (alive) setFrontImage(url)
      })
    }, 220)
    return () => {
      alive = false
      window.clearTimeout(timer)
    }
  }, [name, photoUrl])

  useEffect(() => {
    let alive = true
    void buildBackImage().then((url) => {
      if (alive) setBackImage(url)
    })
    return () => {
      alive = false
    }
  }, [])

  const handlePhoto = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('Selecciona un archivo de imagen.')
      return
    }
    if (file.size > 8 * 1024 * 1024) {
      setError('La imagen supera los 8 MB.')
      return
    }
    setError('')
    const reader = new FileReader()
    reader.onload = () => setPhotoUrl(typeof reader.result === 'string' ? reader.result : null)
    reader.onerror = () => setError('No se pudo leer la imagen.')
    reader.readAsDataURL(file)
  }

  const captureScene = (): string => {
    const canvas = stageRef.current?.querySelector<HTMLCanvasElement>('canvas.lanyard-canvas')
    if (!canvas || !canvas.width || !canvas.height) return ''
    const out = document.createElement('canvas')
    out.width = canvas.width
    out.height = canvas.height
    const ctx = out.getContext('2d')
    if (!ctx) return ''
    const gradient = ctx.createLinearGradient(0, 0, 0, out.height)
    gradient.addColorStop(0, '#0d0d0d')
    gradient.addColorStop(1, '#000000')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, out.width, out.height)
    ctx.drawImage(canvas, 0, 0)
    return out.toDataURL('image/png')
  }

  const handleDownload = () => {
    const isScene = exportMode === 'scene'
    const dataUrl = isScene ? captureScene() : frontImage
    if (!dataUrl) return
    const link = document.createElement('a')
    link.href = dataUrl
    link.download = `carnet-forger-${slugify(name) || 'invitado'}${isScene ? '-lanyard' : '-tarjeta'}.png`
    document.body.appendChild(link)
    link.click()
    link.remove()
  }

  const handleReset = () => {
    setName('')
    setPhotoUrl(null)
    setError('')
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  return (
    <div className="carnet-page">
      <div className="carnet-topbar">
        <Link to="/" className="carnet-back">
          ← Volver a Forger
        </Link>
        <span className="carnet-topbar-label">Carnet del evento</span>
      </div>

      <div className="carnet-layout">
        <section className="carnet-panel">
          <p className="carnet-kicker">Forger Game Show 26</p>
          <h1 className="carnet-heading">Crea tu carnet</h1>
          <p className="carnet-lede">
            Sube tu nombre y una foto para generar tu carnet de invitado. Arrástralo para que se mueva
            y descárgalo como imagen.
          </p>

          <div className="carnet-field">
            <label htmlFor="carnet-name">Nombre</label>
            <input
              id="carnet-name"
              value={name}
              maxLength={28}
              onChange={(event) => setName(event.target.value)}
              placeholder="Tu nombre o gamertag"
              autoComplete="off"
            />
          </div>

          <div className="carnet-field">
            <label htmlFor="carnet-photo">Foto</label>
            <input
              id="carnet-photo"
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhoto}
            />
            <p className="carnet-hint">JPG, PNG o WEBP · máximo 8 MB</p>
          </div>

          {error && (
            <p className="carnet-error" role="alert">
              {error}
            </p>
          )}

          <div className="carnet-field">
            <span className="carnet-field-label">Formato de descarga</span>
            <div className="carnet-modes" role="group" aria-label="Formato de descarga">
              <button
                type="button"
                className={`carnet-mode${exportMode === 'card' ? ' is-active' : ''}`}
                onClick={() => setExportMode('card')}
                aria-pressed={exportMode === 'card'}
              >
                Solo tarjeta
              </button>
              <button
                type="button"
                className={`carnet-mode${exportMode === 'scene' ? ' is-active' : ''}`}
                onClick={() => setExportMode('scene')}
                aria-pressed={exportMode === 'scene'}
              >
                Con lanyard
              </button>
            </div>
            <p className="carnet-hint">
              {exportMode === 'scene'
                ? 'Exporta la vista actual del lanyard con la cinta.'
                : 'Exporta la tarjeta frontal como imagen PNG.'}
            </p>
          </div>

          <div className="carnet-actions">
            <button
              type="button"
              className="carnet-btn carnet-btn--solid"
              onClick={handleDownload}
              disabled={!frontImage}
            >
              Descargar carnet
            </button>
            <button type="button" className="carnet-btn carnet-btn--ghost" onClick={handleReset}>
              Reiniciar
            </button>
          </div>

          <p className="carnet-note">Solo por diversión. Este carnet no es un documento oficial.</p>
        </section>

        <section className="carnet-stage" ref={stageRef}>
          <Lanyard
            frontImage={frontImage || undefined}
            backImage={backImage || undefined}
            orientation="portrait"
            finish="glossy"
            metal="silver"
            cardColor="#ffffff"
            strapColor="#111111"
            size={0.5}
          />
          <p className="carnet-stage-hint">Arrastra la tarjeta · haz clic para girarla</p>
        </section>
      </div>
    </div>
  )
}
