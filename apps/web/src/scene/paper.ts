import { CanvasTexture, PlaneGeometry, RepeatWrapping, SRGBColorSpace } from 'three'

/** As cores do site, para o papel da cena ser o mesmo da tela. */
export const INK = '#1b1a17'
export const RED = '#bf2312'
export const PAPER = '#fbfaf5'
export const CANARY = '#ffec94'
export const PINK = '#f8c6cf'
const TEXT = "'Atkinson Hyperlegible Next', Verdana, sans-serif"
const PRINT = "'Atkinson Hyperlegible Mono', Consolas, monospace"

/** Números repetíveis: a cena sai igual em toda visita. */
export function dice(seed: number) {
  let s = seed
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

/** Fibra do papel: riscos curtos e claros sobre cinza médio, usados como relevo. */
export function fiber(): CanvasTexture {
  const c = document.createElement('canvas')
  c.width = c.height = 512
  const g = c.getContext('2d') as CanvasRenderingContext2D
  const rand = dice(7)
  g.fillStyle = '#808080'
  g.fillRect(0, 0, 512, 512)
  for (let i = 0; i < 9000; i++) {
    const x = rand() * 512
    const y = rand() * 512
    const a = rand() * Math.PI
    const r = 2 + rand() * 9
    g.strokeStyle = rand() < 0.5 ? 'rgba(255,255,255,.13)' : 'rgba(0,0,0,.13)'
    g.lineWidth = 0.6 + rand()
    g.beginPath()
    g.moveTo(x, y)
    g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r)
    g.stroke()
  }
  const t = new CanvasTexture(c)
  t.wrapS = t.wrapT = RepeatWrapping
  return t
}

/** Folha com curvatura: as pontas sobem e o meio encosta. */
export function sheet(w: number, h: number, curl: number, seed = 1): PlaneGeometry {
  const g = new PlaneGeometry(w, h, 28, 28)
  const p = g.attributes.position
  if (!p) return g
  const rand = dice(seed)
  const phase = rand() * 6
  for (let i = 0; i < p.count; i++) {
    const x = (p.getX(i) / w) * 2
    const y = (p.getY(i) / h) * 2
    p.setZ(i, curl * (0.55 * x * x * Math.abs(x) + 0.35 * Math.max(0, -y) ** 3 + 0.08 * Math.sin(x * 2.4 + y * 1.7 + phase)))
  }
  g.computeVertexNormals()
  return g
}

export type Row =
  | { kind: 'title'; text: string }
  | { kind: 'say'; text: string }
  | { kind: 'text' | 'print' | 'red' | 'soft'; text: string; right?: string }
  | { kind: 'marks'; text: string; marks: ('in' | 'out' | 'asked' | null)[] }
  | { kind: 'hatch'; text: string }
  | { kind: 'rule' }

/** Desenha uma folha impressa em 1024 de largura. `zoom` aumenta a letra sem mudar a folha. */
export function print(rows: Row[], w: number, h: number, color: string, zoom = 1, ink = INK): CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 1024
  c.height = Math.round((1024 * h) / w)
  const g = c.getContext('2d') as CanvasRenderingContext2D
  const wide = 1024 / zoom
  const high = c.height / zoom
  g.scale(zoom, zoom)
  g.fillStyle = color
  g.fillRect(0, 0, wide, high)
  const left = 60
  const right = wide - 60
  let y = 60
  const lines = (text: string, font: string, step: number, width = right - left) => {
    g.font = font
    let line = ''
    for (const word of text.split(' ')) {
      const next = line ? `${line} ${word}` : word
      if (line && g.measureText(next).width > width) {
        g.fillText(line, left, y)
        y += step
        line = word
      } else line = next
    }
    g.fillText(line, left, y)
    y += step
  }
  g.textBaseline = 'top'
  for (const r of rows) {
    if (y > high - 50) break
    g.fillStyle = ink
    if (r.kind === 'title') {
      lines(r.text, `700 44px ${TEXT}`, 54)
      y += 14
    } else if (r.kind === 'say') lines(r.text, `500 66px ${TEXT}`, 84)
    else if (r.kind === 'rule') {
      g.fillRect(left, y + 6, right - left, 3)
      y += 34
    } else if (r.kind === 'hatch') {
      lines(r.text, `400 34px ${TEXT}`, 46)
      g.save()
      g.beginPath()
      g.rect(left, y, right - left, 56)
      g.clip()
      g.strokeStyle = INK
      g.lineWidth = 5
      for (let x = left - 60; x < right; x += 16) {
        g.beginPath()
        g.moveTo(x, y + 58)
        g.lineTo(x + 60, y - 2)
        g.stroke()
      }
      g.restore()
      y += 84
    } else if (r.kind === 'marks') {
      lines(r.text, `600 38px ${TEXT}`, 50)
      const gap = (right - left) / Math.max(1, r.marks.length)
      const mid = y + 34
      r.marks.forEach((m, i) => {
        const x = left + gap * (i + 0.5)
        g.strokeStyle = INK
        g.lineWidth = 6
        if (m !== 'out') {
          g.beginPath()
          g.moveTo(x - gap / 2, mid)
          g.lineTo(x + gap / 2, mid)
          g.stroke()
        }
        if (m === 'in') {
          g.beginPath()
          g.arc(x, mid, gap * 0.27, 0, 7)
          g.fill()
        } else if (m === 'out') {
          g.strokeStyle = RED
          g.lineWidth = 8
          g.beginPath()
          g.arc(x, mid, gap * 0.42, Math.PI, 0)
          g.stroke()
        } else if (m === 'asked') {
          g.fillStyle = color
          g.beginPath()
          g.arc(x, mid, gap * 0.25, 0, 7)
          g.fill()
          g.stroke()
          g.fillStyle = INK
        }
      })
      y += 88
    } else {
      const font = r.kind === 'text' ? `600 38px ${TEXT}` : r.kind === 'soft' ? `400 34px ${TEXT}` : `${r.kind === 'red' ? 700 : 500} 34px ${PRINT}`
      g.fillStyle = r.kind === 'red' ? RED : r.kind === 'soft' ? '#57544c' : INK
      let room = right - left
      if (r.right) {
        g.font = font
        const size = g.measureText(r.right).width
        g.fillText(r.right, right - size, y)
        room -= size + 24
      }
      lines(r.text, font, 48, room)
      y += 6
    }
  }
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace
  t.anisotropy = 8
  return t
}
