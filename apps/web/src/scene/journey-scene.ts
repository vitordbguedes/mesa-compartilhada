import {
  AmbientLight, BoxGeometry, Color, DirectionalLight, DoubleSide, Fog, Group, InstancedMesh, MathUtils, Mesh, MeshStandardMaterial, Object3D, PCFShadowMap,
  PerspectiveCamera, PlaneGeometry, PointLight, Scene, Vector3, WebGLRenderer, type Texture,
} from 'three'
import { CANARY, dice, fiber, PAPER, PINK, print, RED, sheet, type Row } from './paper.ts'
import { UPRIGHT } from '../use-media.ts'

/** Tudo o que a cena mostra vem do pedido que está na mesa. */
export interface JourneyData {
  sentence: string
  pieces: { text: string; note: string; kind: 'item' | 'who' | 'missing' }[]
  /** uma ficha por regra, na ordem do catálogo: o grupo é o nível, `hit` é se ela agiu neste pedido */
  cards: { level: number; hit: boolean; name: string }[]
  table: Row[]
  kitchen: Row[]
  self: Row[]
  orders: number
  harmed: number
}

export interface Journey {
  show: (data: JourneyData) => void
  /** 0 é a frase, 1 a leitura, 2 as regras, 3 as vias, 4 os 6.500 pedidos */
  go: (step: number) => void
  obey: (on: boolean) => void
  resize: () => void
  wake: (on: boolean) => void
  dispose: () => void
}

const { lerp, clamp, smoothstep } = MathUtils
const GAP = 9
const stacked = () => matchMedia(UPRIGHT).matches
/** onde a câmera para em cada etapa: posição e alvo, relativos à estação */
const STOPS = [
  { at: [-0.6, 2.7, 5.2], to: [0, 0.95, 0] },
  { at: [1, 4.5, 6.9], to: [0, 1.2, 0] },
  { at: [-5.4, 4, 5.9], to: [-0.35, 0.7, 0] },
  { at: [0.9, 2.4, 10.5], to: [0.2, 1.3, 0] },
  { at: [0, 5.2, 9.5], to: [0, 0.2, -7] },
] as const
/** no celular a imagem é quase quadrada: outros ângulos para caber o mesmo assunto */
const TALL = [
  { at: [-0.4, 2.8, 5.9], to: [0, 0.95, 0] },
  { at: [0.7, 4.9, 6.9], to: [0, 1, 0] },
  { at: [-6.5, 4, 4.5], to: [-0.95, 0.7, 0] },
  { at: [0.4, 2.7, 6.2], to: [0, 1.2, 0] },
  { at: [0, 5.6, 10], to: [0, 0.2, -4] },
] as const

export function createJourney(canvas: HTMLCanvasElement, calm: boolean): Journey {
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFShadowMap
  const scene = new Scene()
  const night = new Color('#15130f')
  scene.background = night
  scene.fog = new Fog(night, 9, 40)
  const camera = new PerspectiveCamera(34, 1, 0.1, 90)

  scene.add(new AmbientLight('#fff8ee', 0.8))
  const key = new DirectionalLight('#fff6e8', 2.7)
  key.castShadow = true
  const shade = matchMedia('(pointer: coarse)').matches ? 1024 : 2048
  key.shadow.mapSize.set(shade, shade)
  key.shadow.radius = 5
  key.shadow.bias = -0.0004
  key.shadow.normalBias = 0.03
  Object.assign(key.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 30 })
  scene.add(key, key.target)
  // luz rasante com as cores das vias: dá volume à fibra do papel e tinge a mesa
  const warm = new PointLight(CANARY, 34, 16, 1.7)
  const rose = new PointLight('#ff8fa3', 30, 16, 1.7)
  scene.add(warm, rose)

  const grain = fiber()
  const wide = fiber()
  wide.repeat.set(26, 9)
  const floor = new Mesh(new PlaneGeometry(130, 90), new MeshStandardMaterial({ color: '#2a2620', roughness: 0.82, bumpMap: wide, bumpScale: 2.2 }))
  floor.rotation.x = -Math.PI / 2
  floor.position.set(GAP * 2, 0, -22)
  floor.receiveShadow = true
  scene.add(floor)

  const paper = (color: string, map?: Texture) => new MeshStandardMaterial({ color: map ? '#ffffff' : color, map: map ?? null, roughness: 0.93, bumpMap: grain, bumpScale: 0.9, side: DoubleSide })
  const page = (w: number, h: number, curl: number, seed: number, rows: Row[], color: string, zoom = 1) => {
    const m = new Mesh(sheet(w, h, curl, seed), paper(color, print(rows, w, h, color, zoom)))
    m.castShadow = m.receiveShadow = true
    return m
  }

  // o que depende do pedido é refeito a cada mudança
  let live = new Group()
  let slip: Mesh | null = null
  let labels: { mesh: Mesh; home: Vector3; up: Vector3; turn: number }[] = []
  let copies: Mesh[] = []
  scene.add(live)

  // 43 fichas de regra, como um fichário aberto
  const cardShape = new BoxGeometry(0.045, 1.25, 1.75)
  const cards: Mesh<BoxGeometry, MeshStandardMaterial>[] = []
  const fileBox = new Group()
  fileBox.position.x = GAP * 2
  scene.add(fileBox)
  const wood = new MeshStandardMaterial({ color: '#3a332a', roughness: 0.6, bumpMap: grain, bumpScale: 1.4 })
  for (const [w, h, d, x, y, z] of [
    [6.7, 0.5, 0.1, 0, 0.25, 0.98],
    [6.7, 0.5, 0.1, 0, 0.25, -0.98],
    [0.1, 0.5, 1.96, -3.3, 0.25, 0],
    [0.1, 0.5, 1.96, 3.3, 0.25, 0],
  ] as const) {
    const side = new Mesh(new BoxGeometry(w, h, d), wood)
    side.position.set(x, y, z)
    side.castShadow = side.receiveShadow = true
    fileBox.add(side)
  }

  // um papel por pedido simulado
  let field: InstancedMesh | null = null
  let far: number[] = []
  let red: boolean[] = []
  const white = new Color('#d9d4c6')
  const ribbon = new Color(RED)
  let wave = 1

  const free = (o: Object3D) =>
    o.traverse((x) => {
      if (!(x instanceof Mesh)) return
      x.geometry.dispose()
      const m = x.material as MeshStandardMaterial
      m.map?.dispose()
      m.dispose()
    })

  function build(d: JourneyData) {
    scene.remove(live)
    free(live)
    live = new Group()
    scene.add(live)

    slip = page(3.1, 1.75, 0.2, 3, [{ kind: 'say', text: d.sentence }], PAPER)
    live.add(slip)

    const shown = d.pieces.slice(0, 8)
    labels = shown.map((p, i) => {
      const w = clamp(0.4 + p.text.length * 0.088, 1.05, 2.1)
      const rows: Row[] = [{ kind: 'title', text: p.text }, { kind: p.kind === 'missing' ? 'red' : 'soft', text: p.note }]
      const h = 0.6
      const mesh = page(w, h, 0.05, 11 + i, rows, p.kind === 'who' ? CANARY : PAPER, 2.9 / w)
      const col = i % 2
      const row = Math.floor(i / 2)
      const total = Math.ceil(shown.length / 2)
      const home = new Vector3(GAP + (col ? 0.6 : -0.6), 0.16 + i * 0.012, (row - (total - 1) / 2) * 0.36)
      const up = new Vector3(GAP + (col ? 1.12 : -1.12), 1.2 + (total - row) * 0.4 + (col ? 0.12 : 0), (row - (total - 1) / 2) * 0.78)
      live.add(mesh)
      return { mesh, home, up, turn: (col ? -1 : 1) * 0.1 }
    })

    copies = [
      page(2.3, 2.8, 0.24, 21, d.table, PAPER, 1.22),
      page(2.3, 2.8, 0.24, 22, d.kitchen, CANARY, 1.22),
      page(2.3, 2.8, 0.24, 23, d.self, PINK, 1.22),
    ]
    live.add(...copies)

    if (cards.length !== d.cards.length) {
      for (const c of cards) fileBox.remove(c)
      cards.length = 0
      const levels = Math.max(...d.cards.map((c) => c.level))
      const step = (6.1 - levels * 0.16) / d.cards.length
      d.cards.forEach((c, i) => {
        const m = new Mesh(cardShape, new MeshStandardMaterial({ color: PAPER, roughness: 0.9, bumpMap: grain, bumpScale: 0.8 }))
        m.position.x = -3.05 + i * step + c.level * 0.16
        m.rotation.z = -0.12 - 0.02 * (i % 3)
        m.castShadow = m.receiveShadow = true
        cards.push(m)
        fileBox.add(m)
      })
    }
    cards.forEach((m, i) => {
      const c = d.cards[i]
      m.userData.hit = c?.hit ?? false
      for (const old of m.children.slice()) {
        m.remove(old)
        free(old)
      }
      if (!c?.hit) return
      // a ficha que age mostra o nome da regra
      const face = new Mesh(new PlaneGeometry(1.75, 1.25), new MeshStandardMaterial({ map: print([{ kind: 'title', text: c.name }], 1.75, 1.25, RED, 2.1, '#ffffff'), transparent: true, opacity: 0, roughness: 0.93, bumpMap: grain, bumpScale: 0.8 }))
      face.position.x = -0.026
      face.rotation.y = -Math.PI / 2
      face.receiveShadow = true
      m.add(face)
    })

    if (!field) {
      const rand = dice(41)
      const across = 65
      field = new InstancedMesh(new PlaneGeometry(0.34, 0.24), new MeshStandardMaterial({ roughness: 0.95, side: DoubleSide }), d.orders)
      const at = new Object3D()
      red = Array.from({ length: d.orders }, (_, i) => i < d.harmed)
      for (let i = red.length - 1; i > 0; i--) {
        const j = Math.floor(rand() * (i + 1))
        const keep = red[i] as boolean
        red[i] = red[j] as boolean
        red[j] = keep
      }
      for (let i = 0; i < d.orders; i++) {
        const row = Math.floor(i / across)
        const z = 4.6 - row * 0.4
        at.position.set(GAP * 4 + ((i % across) - (across - 1) / 2) * 0.43 + (rand() - 0.5) * 0.08, 0.07 + rand() * 0.05, z + (rand() - 0.5) * 0.07)
        at.rotation.set(-1.05 + (rand() - 0.5) * 0.24, (rand() - 0.5) * 0.24, (rand() - 0.5) * 0.24)
        at.updateMatrix()
        field.setMatrixAt(i, at.matrix)
        far.push(row / Math.ceil(d.orders / across))
      }
      scene.add(field)
      paint()
    }
  }

  const mixed = new Color()
  /** a regra passa da frente para o fundo e apaga o vermelho */
  function paint() {
    if (!field) return
    for (let i = 0; i < red.length; i++) {
      const on = red[i] ? smoothstep((wave * 1.25 - (far[i] as number)) / 0.25, 0, 1) : 0
      field.setColorAt(i, mixed.copy(white).lerp(ribbon, on))
    }
    if (field.instanceColor) field.instanceColor.needsUpdate = true
  }

  let goal = 0
  let step = 0
  let wantWave = 1
  let awake = false
  let frame = 0
  let dirty = true
  const mouse = { x: 0, y: 0, sx: 0, sy: 0 }
  const from = new Vector3()
  const look = new Vector3()

  function pose() {
    const i = Math.min(3, Math.floor(step))
    const raw = step - i
    // fica um pouco em cada parada antes de seguir
    const k = smoothstep(raw, 0.12, 0.88)
    const tall = camera.aspect < 1.25 && stacked()
    const stops = tall ? TALL : STOPS
    const a = stops[i] as (typeof stops)[number]
    const b = stops[i + 1] as (typeof stops)[number]
    const x = (i + k) * GAP
    from.set(x + lerp(a.at[0], b.at[0], k) + mouse.sx * 0.5, lerp(a.at[1], b.at[1], k) + Math.sin(k * Math.PI) * 0.9 - mouse.sy * 0.3, lerp(a.at[2], b.at[2], k))
    look.set(x + lerp(a.to[0], b.to[0], k), lerp(a.to[1], b.to[1], k), lerp(a.to[2], b.to[2], k))
    camera.position.copy(from)
    camera.lookAt(look)
    key.position.set(x - 3.2, 8.5, 4.6)
    key.target.position.set(x, 0, 0)
    warm.position.set(x + 4.2, 2.1, -2.6)
    rose.position.set(x - 4.4, 1.5, -2.2)

    // sobre os 6.500 papéis claros a mesma luz estouraria
    const dim = smoothstep(step, 3.1, 3.9)
    warm.intensity = lerp(34, 9, dim)
    rose.intensity = lerp(30, 9, dim)

    if (slip) {
      const s = smoothstep(step, 0.12, 0.88)
      slip.position.set(s * GAP, lerp(1.1, 0.1, s) + Math.sin(s * Math.PI) * 0.7, lerp(0, 0.05, s))
      slip.rotation.set(lerp(-0.34, -Math.PI / 2, s), lerp(0.16, 0, s), lerp(-0.05, 0.05, s))
    }
    const lift = smoothstep(step, 0.55, 1)
    const leave = smoothstep(step, 1.15, 1.85)
    labels.forEach(({ mesh, home, up, turn }, n) => {
      const late = clamp(lift * 1.5 - n * 0.06, 0, 1)
      const e = smoothstep(late, 0, 1)
      mesh.visible = step > 0.5 && leave < 1
      mesh.position.lerpVectors(home, up, e)
      // depois da leitura, cada pedaço entra no fichário
      const go = smoothstep(clamp(leave * 1.4 - n * 0.05, 0, 1), 0, 1)
      mesh.position.x += go * (GAP - 0.2)
      mesh.position.y += Math.sin(go * Math.PI) * 1.1 - go * 0.9
      mesh.rotation.set(lerp(-Math.PI / 2, -0.62, e), turn * e, 0)
      mesh.scale.setScalar(lerp(1, 0.35, go))
    })

    const read = smoothstep(step, 1.35, 2)
    const quiet = 1 - smoothstep(step, 2.3, 2.9)
    cards.forEach((m, n) => {
      const pass = clamp(read * 1.7 - (n / cards.length) * 0.7, 0, 1)
      const hit = m.userData.hit as boolean
      const bump = Math.sin(pass * Math.PI) * 0.12
      m.position.y = 0.66 + bump + (hit ? smoothstep(pass, 0.4, 1) * 0.62 * quiet : 0)
      m.material.color.set(PAPER)
      if (!hit) return
      m.material.color.lerp(ribbon, smoothstep(pass, 0.4, 1))
      const face = m.children[0] as Mesh<PlaneGeometry, MeshStandardMaterial> | undefined
      if (face) face.material.opacity = smoothstep(pass, 0.4, 1)
    })

    const open = smoothstep(step, 2.4, 3)
    copies.forEach((m, n) => {
      m.visible = step > 2.05 && step < 3.98
      const side = n - 1
      m.position.set(GAP * 3 + side * lerp(0.05, tall ? 0.72 : 2.3, open), lerp(0.5, 1.62, open) - (tall ? n * 0.28 * open : Math.abs(side) * 0.06), lerp(-n * 0.05, tall ? n * 0.55 - 0.5 : -Math.abs(side) * 0.25, open))
      m.rotation.set(lerp(-1.35, -0.2, open), lerp(0, -side * (tall ? 0.12 : 0.27), open), lerp(0, side * -0.03, open))
    })
    if (field) {
      // os pedidos sobem da mesa quando as três vias saem
      field.visible = step > 3.05
      field.position.y = lerp(-0.5, 0, smoothstep(step, 3.1, 3.75))
    }
  }

  function render() {
    pose()
    renderer.render(scene, camera)
  }

  function tick() {
    frame = 0
    if (!awake) return
    const settle = calm ? 1 : 0.085
    const before = step
    step = lerp(step, goal, settle)
    if (Math.abs(step - goal) < 0.0004) step = goal
    mouse.sx = lerp(mouse.sx, mouse.x, 0.05)
    mouse.sy = lerp(mouse.sy, mouse.y, 0.05)
    if (wave !== wantWave) {
      wave = calm ? wantWave : clamp(wave + Math.sign(wantWave - wave) * 0.018, 0, 1)
      paint()
      dirty = true
    }
    const moving = step !== before || Math.abs(mouse.sx - mouse.x) + Math.abs(mouse.sy - mouse.y) > 0.002
    if (moving || dirty) render()
    dirty = false
    if (moving || step !== goal || wave !== wantWave) again()
  }
  const again = () => {
    if (awake && !frame) frame = requestAnimationFrame(tick)
  }
  const poke = () => {
    dirty = true
    again()
  }

  const point = (e: PointerEvent) => {
    if (calm || e.pointerType !== 'mouse') return
    mouse.x = (e.clientX / innerWidth) * 2 - 1
    mouse.y = (e.clientY / innerHeight) * 2 - 1
    again()
  }
  addEventListener('pointermove', point, { passive: true })
  // o celular pode tirar a memória de vídeo da página em segundo plano: ao voltar, desenha de novo
  canvas.addEventListener('webglcontextrestored', poke)

  return {
    show(d) {
      build(d)
      poke()
    },
    go(s) {
      goal = calm ? Math.round(s) : clamp(s, 0, 4)
      again()
    },
    obey(on) {
      wantWave = on ? 1 : 0
      again()
    },
    resize() {
      const { clientWidth: w, clientHeight: h } = canvas
      if (!w || !h) return
      renderer.setPixelRatio(Math.min(devicePixelRatio, w < 700 ? 2 : 1.75))
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      // ao lado do texto a cena precisa da mesma largura em qualquer tela: em tela menos larga, a lente abre
      camera.fov = stacked() ? (camera.aspect < 1.05 ? 40 : 34) : 2 * MathUtils.radToDeg(Math.atan(Math.tan(MathUtils.degToRad(17)) * Math.max(1, 1.7 / camera.aspect)))
      // no computador o texto ocupa a esquerda: o assunto da cena vai para a direita
      if (!stacked()) camera.setViewOffset(w, h, -0.19 * w, 0, w, h)
      else camera.clearViewOffset()
      camera.updateProjectionMatrix()
      poke()
    },
    wake(on) {
      awake = on
      if (on) poke()
    },
    dispose() {
      awake = false
      cancelAnimationFrame(frame)
      removeEventListener('pointermove', point)
      canvas.removeEventListener('webglcontextrestored', poke)
      free(scene)
      grain.dispose()
      wide.dispose()
      renderer.dispose()
    },
  }
}
