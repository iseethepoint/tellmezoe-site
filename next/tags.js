import * as THREE from 'three'
import { RoomEnvironment } from '/next/lib/RoomEnvironment.js'

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const lerp = (a, b, t) => a + (b - a) * t
const ramp = (t, a, b) => {
  const k = clamp((t - a) / (b - a))
  return k * k * (3 - 2 * k)
}
const W = 1024, H = 1536, CUT = 0.15, HOLE_Y = 0.1, HOLE_R = 0.05, KNOT = 0.2
const INK = '#15130f', RED = '#e0391f'
const MONO = 'ui-monospace, "SF Mono", Menlo, monospace'
const coarse = matchMedia('(pointer: coarse)').matches
const SANS = 'Suisse, "Helvetica Neue", Arial, sans-serif'
const mono = (px, w = 500) => `${w} ${px}px ${MONO}`
const sans = px => `500 ${px}px ${SANS}`
const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647
const drawer = document.getElementById('n-dr')

function outline(x) {
  const c = W * CUT, r = 20
  x.beginPath()
  x.moveTo(c + r, 0)
  x.arcTo(W - c, 0, W, c, r)
  x.arcTo(W, c, W, H, r)
  x.arcTo(W, H, 0, H, r * 1.3)
  x.arcTo(0, H, 0, c, r * 1.3)
  x.arcTo(0, c, c, 0, r)
  x.arcTo(c, 0, W - c, 0, r)
  x.closePath()
  x.moveTo(W / 2 + W * HOLE_R, H * HOLE_Y)
  x.arc(W / 2, H * HOLE_Y, W * HOLE_R, 0, Math.PI * 2, true)
}

function sheet(fn, r = 1, worn = false) {
  const c = document.createElement('canvas')
  c.width = W * r
  c.height = H * r
  const x = c.getContext('2d')
  x.scale(r, r)
  fn(x)
  if (worn) wear(x, W, H, 3)
  return c
}

function wear(x, w, h, seed) {
  const rnd = seeded(seed)
  x.save()
  x.globalCompositeOperation = 'destination-out'
  for (let i = 0; i < w * h / 520; i++) {
    x.globalAlpha = 0.12 + rnd() * 0.5
    x.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2.6, 1 + rnd() * 1.8)
  }
  for (let i = 0; i < w * h / 26000; i++) {
    const px = rnd() * w, py = rnd() * h, a = rnd() * Math.PI
    x.globalAlpha = 0.25 + rnd() * 0.4
    x.lineWidth = 1 + rnd() * 1.4
    x.beginPath()
    x.moveTo(px, py)
    x.lineTo(px + Math.cos(a) * (6 + rnd() * 22), py + Math.sin(a) * (6 + rnd() * 22))
    x.stroke()
  }
  x.restore()
}

function fibres(x, rnd, n, light, dark, lo, hi) {
  for (let i = 0; i < n; i++) {
    const px = rnd() * W, py = rnd() * H, l = lo + rnd() * (hi - lo), a = (rnd() - 0.5) * Math.PI * (rnd() > 0.3 ? 0.5 : 1)
    const bend = (rnd() - 0.5) * l * 0.5
    x.strokeStyle = rnd() > 0.5 ? light(rnd()) : dark(rnd())
    x.lineWidth = 0.5 + rnd() * 1
    x.beginPath()
    x.moveTo(px, py)
    x.quadraticCurveTo(px + Math.cos(a) * l * 0.5 - Math.sin(a) * bend, py + Math.sin(a) * l * 0.5 + Math.cos(a) * bend, px + Math.cos(a) * l, py + Math.sin(a) * l)
    x.stroke()
  }
}

function grain(x, rnd, amount, tint) {
  const im = x.getImageData(0, 0, W, H), d = im.data
  for (let i = 0; i < d.length; i += 4) {
    const n = (rnd() + rnd() - 1) * amount
    d[i] += n * tint[0]
    d[i + 1] += n * tint[1]
    d[i + 2] += n * tint[2]
  }
  x.putImageData(im, 0, 0)
}

function paper() {
  return sheet(x => {
    const rnd = seeded(11)
    x.fillStyle = '#ebe4d4'
    x.fillRect(0, 0, W, H)
    for (let i = 0; i < 90; i++) {
      const px = rnd() * W, py = rnd() * H, r = 120 + rnd() * 320
      const g = x.createRadialGradient(px, py, 0, px, py, r)
      g.addColorStop(0, rnd() > 0.5 ? 'rgba(255,252,244,0.07)' : 'rgba(130,116,90,0.03)')
      g.addColorStop(1, 'rgba(0,0,0,0)')
      x.fillStyle = g
      x.fillRect(px - r, py - r, r * 2, r * 2)
    }
    grain(x, rnd, 9, [1, 0.97, 0.9])
    fibres(x, rnd, 30000, k => `rgba(255,253,246,${0.05 + k * 0.1})`, k => `rgba(120,106,82,${0.025 + k * 0.06})`, 4, 22)
    fibres(x, rnd, 300, k => `rgba(255,254,250,${0.14 + k * 0.2})`, k => `rgba(110,96,70,${0.08 + k * 0.12})`, 10, 46)
    for (let i = 0; i < 420; i++) {
      x.fillStyle = `rgba(96,84,60,${0.05 + rnd() * 0.14})`
      x.fillRect(rnd() * W, rnd() * H, 1 + rnd() * 2, 1 + rnd() * 1.6)
    }
    const e = x.createRadialGradient(W / 2, H * 0.46, W * 0.36, W / 2, H / 2, H * 0.78)
    e.addColorStop(0, 'rgba(90,78,54,0)')
    e.addColorStop(1, 'rgba(90,78,54,0.11)')
    x.fillStyle = e
    x.fillRect(0, 0, W, H)
  })
}

function relief() {
  const c = document.createElement('canvas')
  c.width = W / 2
  c.height = H / 2
  const x = c.getContext('2d'), rnd = seeded(23)
  x.fillStyle = '#808080'
  x.fillRect(0, 0, c.width, c.height)
  x.scale(0.5, 0.5)
  fibres(x, rnd, 30000, k => `rgba(255,255,255,${0.1 + k * 0.3})`, k => `rgba(0,0,0,${0.1 + k * 0.26})`, 5, 30)
  fibres(x, rnd, 420, k => `rgba(255,255,255,${0.4 + k * 0.4})`, k => `rgba(0,0,0,${0.3 + k * 0.3})`, 14, 52)
  return c
}

function twine() {
  const c = document.createElement('canvas')
  c.width = 32
  c.height = 32
  const x = c.getContext('2d'), rnd = seeded(5)
  x.fillStyle = '#e4dccb'
  x.fillRect(0, 0, 32, 32)
  for (let i = -2; i < 6; i++) {
    x.strokeStyle = i % 2 ? 'rgba(110,98,76,0.55)' : 'rgba(255,253,246,0.6)'
    x.lineWidth = 3.4
    x.beginPath()
    x.moveTo(-4, i * 8 + 12)
    x.lineTo(36, i * 8 - 8)
    x.stroke()
  }
  for (let i = 0; i < 160; i++) {
    x.fillStyle = `rgba(${rnd() > 0.5 ? '255,252,240' : '90,78,56'},${rnd() * 0.3})`
    x.fillRect(rnd() * 32, rnd() * 32, 1 + rnd() * 3, 1)
  }
  return c
}

function bars(x, left, top, width, height, seed) {
  let px = left
  const rnd = seeded(seed)
  while (px < left + width - 8) {
    const w = 2 + Math.floor(rnd() * 4) * 2
    x.fillRect(px, top, w, height)
    px += w + 3 + Math.floor(rnd() * 3) * 3
  }
}

function rule(x, y, dashed, a = 0.3) {
  x.save()
  x.strokeStyle = INK
  x.globalAlpha = dashed ? 0.75 : a
  x.lineWidth = 2
  x.setLineDash(dashed ? [10, 9] : [])
  x.beginPath()
  x.moveTo(104, y)
  x.lineTo(W - 104, y)
  x.stroke()
  x.restore()
}

function perf(x, y) {
  x.save()
  x.fillStyle = INK
  x.globalAlpha = 0.5
  for (let px = 30; px < W - 20; px += 26) {
    x.beginPath()
    x.arc(px, y, 4.2, 0, Math.PI * 2)
    x.fill()
  }
  x.restore()
}

function wrap(x, text, left, top, width, lh) {
  let line = '', y = top
  text.split(' ').forEach(w => {
    const t = line ? line + ' ' + w : w
    if (x.measureText(t).width > width && line) {
      x.fillText(line, left, y)
      line = w
      y += lh
    } else line = t
  })
  x.fillText(line, left, y)
}

function head(x, a, b, px) {
  x.fillStyle = INK
  x.font = mono(px)
  x.textAlign = 'left'
  x.fillText(a, 104, 330)
  x.textAlign = 'right'
  x.fillText(b, W - 104, 330)
  rule(x, 362, true)
  x.textAlign = 'left'
}

const ART = {
  blank: () => sheet(x => {
    x.globalAlpha = 0.34
    head(x, 'TODAY', '05:58', 44)
    x.globalAlpha = 0.2
    ;[832, 924, 1016, 1108].forEach(y => rule(x, y, false, 1))
    x.globalAlpha = 0.5
    perf(x, 1176)
  }),
  decision: (d, r) => sheet(x => {
    const fs = d.size || 190, step = 92
    head(x, d.a, d.b, 44)
    x.font = sans(fs)
    x.fillStyle = INK
    x.fillText(d.l1, 92, 580)
    x.fillStyle = RED
    x.fillText(d.l2, 92, 580 + fs * 0.93)
    x.fillStyle = INK
    d.rows.forEach((r, i) => {
      const y = 896 + i * step
      rule(x, y - 64, false)
      x.font = `${i === d.rows.length - 1 ? 500 : 300} 52px ${SANS}`
      x.textAlign = 'left'
      x.fillText(r[0], 104, y)
      if (r[1]) {
        x.textAlign = 'right'
        x.fillText(r[1], W - 104, y)
      }
    })
    x.textAlign = 'left'
    perf(x, 1176)
    if (d.hold) return
    bars(x, 104, 1226, W - 208, 130, 9)
    x.font = mono(38)
    x.textAlign = 'center'
    x.fillText(d.code, W / 2, 1412)
  }, r, true),
  module: (d, r) => sheet(x => {
    const fs = d.size || 160
    head(x, d.a, d.b, 54)
    x.font = sans(fs)
    x.fillStyle = INK
    d.name.forEach((n, i) => x.fillText(n, 92, 570 + i * fs * 0.94))
    const y0 = 570 + (d.name.length - 1) * fs * 0.94 + 110
    rule(x, y0 - 40, false)
    x.font = `300 72px ${SANS}`
    wrap(x, d.text, 104, y0 + 60, W - 208, 88)
    perf(x, 1214)
    x.font = mono(48)
    x.fillText(d.cap, 104, 1290)
    x.fillStyle = RED
    x.font = sans(150)
    x.fillText(d.num, 94, 1440)
  }, r, true),
  back: col => sheet(x => {
    x.fillStyle = col
    x.textAlign = 'center'
    x.font = sans(330)
    x.fillText('zoe', W / 2 - 12, 800)
    x.font = mono(28)
    x.fillText('RETAIL DECISIONS, READY BY MORNING', W / 2, 900)
    bars(x, 250, 1180, W - 500, 150, 5)
    x.fillText('ZOE 0600 0900', W / 2, 1380)
  }, 1, true)
}

const seals = {}
function seal(label, sub) {
  const id = label + sub
  if (seals[id]) return seals[id]
  const c = document.createElement('canvas')
  c.width = 640
  c.height = 260
  const x = c.getContext('2d')
  x.translate(320, 130)
  x.strokeStyle = RED
  x.fillStyle = RED
  x.lineWidth = 12
  x.strokeRect(-290, -100, 580, 200)
  x.lineWidth = 4
  x.strokeRect(-270, -80, 540, 160)
  x.textAlign = 'center'
  x.font = mono(80, 700)
  x.fillText(label, 0, 6)
  x.font = mono(38, 700)
  x.fillText(sub, 0, 66)
  x.setTransform(1, 0, 0, 1, 0, 0)
  wear(x, 640, 260, 17)
  wear(x, 640, 260, 29)
  return (seals[id] = c)
}

function stamp(x, k, label, sub) {
  if (k <= 0) return
  const s = lerp(2.4, 1, clamp(k))
  x.save()
  x.translate(W * 0.56, 1322)
  x.rotate(-0.21)
  x.scale(s, s)
  x.globalAlpha = clamp(k * 3) * 0.94
  x.drawImage(seal(label, sub), -320, -130)
  x.restore()
}

function holdBox(x, k) {
  x.save()
  x.strokeStyle = INK
  x.lineWidth = 3
  x.setLineDash([14, 10])
  x.strokeRect(104, 1214, W - 208, 190)
  x.setLineDash([])
  if (k > 0) {
    x.fillStyle = RED
    x.globalAlpha = 0.85
    x.fillRect(104, 1214, (W - 208) * clamp(k), 190)
    x.globalAlpha = 1
  }
  x.fillStyle = INK
  x.textAlign = 'center'
  x.font = mono(46, 700)
  x.fillText(coarse ? 'TAP TO APPROVE' : 'HOLD TO APPROVE', W / 2, 1324)
  x.restore()
}

let shared = null

class Tag {
  constructor(yaw, res = 1, dark = false) {
    const { bump, backTex, edgeTex, brass, depthMat, grommet, loop, knot, strand } = shared
    const jute = dark ? shared.juteDark : shared.jute
    this.res = res
    const canvas = () => {
      const c = document.createElement('canvas')
      c.width = W * res
      c.height = H * res
      return c
    }
    this.c = canvas()
    this.x = this.c.getContext('2d')
    this.rc = canvas()
    this.rx = this.rc.getContext('2d')
    this.tex = new THREE.CanvasTexture(this.c)
    this.tex.colorSpace = THREE.SRGBColorSpace
    this.tex.anisotropy = 8
    this.rough = new THREE.CanvasTexture(this.rc)
    this.key = ''
    this.geo = new THREE.PlaneGeometry(1, 1.5, 22, 32)
    this.rest = this.geo.attributes.position.array.slice()
    const mk = (map, side, roughnessMap) => new THREE.MeshPhysicalMaterial({
      map, roughnessMap, bumpMap: bump, bumpScale: 2.6, roughness: 0.96, metalness: 0, alphaTest: 0.5, alphaToCoverage: true, envMapIntensity: 0.42, side,
      sheen: 0.3, sheenRoughness: 0.6, sheenColor: new THREE.Color(0xffffff)
    })
    const body = new THREE.Group()
    const f = new THREE.Mesh(this.geo, mk(this.tex, THREE.FrontSide, this.rough))
    f.position.z = 0.0066
    f.castShadow = true
    f.customDepthMaterial = depthMat
    const b = new THREE.Mesh(this.geo, mk(backTex, THREE.BackSide, null))
    b.position.z = -0.0066
    body.add(f, b)
    this.mats = [f.material, b.material]
    this.dim = 1
    const em = new THREE.MeshStandardMaterial({ map: edgeTex, roughness: 1, alphaTest: 0.5, side: THREE.DoubleSide, envMapIntensity: 0.3 })
    this.mats.push(em)
    for (let i = 0; i < 6; i++) {
      const m = new THREE.Mesh(this.geo, em)
      m.position.z = -0.0055 + i * 0.0022
      body.add(m)
    }
    body.position.y = -(0.75 - 1.5 * HOLE_Y)
    const g1 = new THREE.Mesh(grommet, brass)
    g1.position.z = 0.0062
    const g2 = new THREE.Mesh(grommet, brass)
    g2.rotation.y = Math.PI
    g2.position.z = -0.0062
    this.tag = new THREE.Group()
    this.tag.add(body, g1, g2, new THREE.Mesh(loop, jute), new THREE.Mesh(knot, jute))
    this.tag.children[4].position.y = KNOT
    this.cordTex = shared.twineTex.clone()
    this.cordTex.needsUpdate = true
    this.cord = new THREE.Mesh(strand, new THREE.MeshStandardMaterial({ map: this.cordTex, bumpMap: this.cordTex, bumpScale: 1.4, roughness: 1 }))
    if (dark) this.cord.material.color.setScalar(0.16)
    this.swing = new THREE.Group()
    this.swing.add(this.tag, this.cord)
    this.root = new THREE.Group()
    this.root.add(this.swing)
    this.root.visible = false
    this.st = { tz: 0, vz: 0, tx: 0, vx: 0, yaw, vyaw: 0, bend: 0, vbend: 0 }
    this.pose = { x: 0, y: 9, s: 1, yaw: 0, cord: null, fast: false, dim: 1 }
    this.seed = Math.random() * 10
    this.twist = (Math.random() - 0.5) * 0.05
    this.snap = true
  }

  print(art, p, extra) {
    const q = Math.round(clamp(p) * 240) / 240
    const key = `${art.id}|${q}|${extra ? extra.key : ''}`
    if (key === this.key) return
    this.key = key
    const x = this.x, rx = this.rx, h = Math.round(H * q), k = art.c.height / H
    x.setTransform(this.res, 0, 0, this.res, 0, 0)
    rx.setTransform(this.res, 0, 0, this.res, 0, 0)
    x.clearRect(0, 0, W, H)
    x.save()
    outline(x)
    x.clip('evenodd')
    x.drawImage(shared.base, 0, 0, W, H)
    x.globalCompositeOperation = 'multiply'
    rx.globalAlpha = 1
    rx.fillStyle = '#fff'
    rx.fillRect(0, 0, W, H)
    if (q > 0) {
      x.drawImage(art.c, 0, 0, art.c.width, h * k, 0, 0, W, h)
      rx.globalAlpha = 0.6
      rx.drawImage(art.c, 0, 0, art.c.width, h * k, 0, 0, W, h)
      if (q < 1) {
        x.fillStyle = RED
        x.fillRect(0, h - 4, W, 6)
      }
    }
    if (extra) {
      extra.draw(x)
      extra.draw(rx)
    }
    x.globalCompositeOperation = 'source-over'
    x.strokeStyle = 'rgba(255,253,247,0.6)'
    x.lineWidth = 7
    outline(x)
    x.stroke()
    x.restore()
    this.tex.needsUpdate = true
    this.rough.needsUpdate = true
  }

  kick(vz, vyaw) {
    this.st.vz += vz
    this.st.vyaw += vyaw
  }

  update(dt, now, v) {
    const { st, pose, root } = this
    const k = v.still ? 0 : 1
    const wind = v.wind * (v.near(root.position) ? 1 : 0.2)
    st.vz += (wind * 1.5 - st.tz * 14 * dt - st.vz * 1.9 * dt) * k
    st.tz = clamp(st.tz + st.vz * dt * 6, -0.5, 0.5)
    st.vx += (v.scroll - st.tx * 13 * dt - st.vx * 2.1 * dt) * k
    st.tx = clamp(st.tx + st.vx * dt * 6, -0.4, 0.4)
    const idle = (Math.sin(now * 0.0007 + this.seed) * 0.045 + Math.sin(now * 0.0013 + this.seed * 2) * 0.022) * k
    st.vyaw += (pose.yaw + idle - st.yaw) * 9 * dt + wind * 2.2 * k - st.vyaw * 2.6 * dt
    st.yaw += st.vyaw * dt * 6
    st.vbend += (st.vz * 3.2 + st.vyaw * 0.7 - st.bend) * 40 * dt - st.vbend * 6 * dt
    st.bend += st.vbend * dt

    this.dim += (pose.dim - this.dim) * Math.min(1, dt * 5)
    this.mats.forEach(m => m.color.setScalar(this.dim))
    const a = this.snap || pose.lock ? 1 : Math.min(1, dt * (pose.fast ? 16 : 6))
    root.position.x += (pose.x - root.position.x) * a
    root.position.y += (pose.y - root.position.y) * a
    root.scale.setScalar(root.scale.x + (pose.s - root.scale.x) * a)
    this.snap = false

    const len = Math.max(0.02, pose.cord === null ? (v.halfH * 1.3 - root.position.y) / root.scale.x : pose.cord / root.scale.x)
    this.swing.position.y = len + KNOT
    this.swing.rotation.set(st.tx, 0, st.tz)
    this.tag.position.y = -len - KNOT
    this.tag.rotation.set(st.tx * 0.5, st.yaw, st.tz * 0.4)
    this.cord.position.y = -len / 2
    this.cord.scale.y = len
    this.cordTex.repeat.set(1, len * 34)

    const pos = this.geo.attributes.position.array, rest = this.rest
    const b = clamp(st.bend, -0.5, 0.5), curl = 0.05 + Math.sin(now * 0.0009 + this.seed) * 0.012
    for (let i = 0; i < pos.length; i += 3) {
      const px = rest[i], py = rest[i + 1], d = (0.75 - py) / 1.5
      pos[i + 2] = -curl * px * px * 1.6 + b * d * d * px * 0.9 + Math.sin(py * 3.2 + now * 0.0012 + this.seed) * 0.006 * d + this.twist * px * (d - 0.3) * 2
    }
    this.geo.attributes.position.needsUpdate = true
    this.geo.computeVertexNormals()
  }
}

const PX = 1.42, PY = 1.86, MAX = 5400
const smooth = t => t * t * (3 - 2 * t)
const back = t => 1 + 2.4 * Math.pow(t - 1, 3) + 1.4 * Math.pow(t - 1, 2)

class Wall {
  constructor(scene, map) {
    this.time = { value: 0 }
    this.sway = { value: 0.045 }
    const mat = new THREE.MeshStandardMaterial({ map, roughness: 0.96, alphaTest: 0.5, side: THREE.DoubleSide, envMapIntensity: 0.3 })
    mat.onBeforeCompile = sh => {
      sh.uniforms.uTime = this.time
      sh.uniforms.uSway = this.sway
      sh.vertexShader = 'uniform float uTime;\nuniform float uSway;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
#ifdef USE_INSTANCING
float ph = instanceMatrix[3].x * 1.7 + instanceMatrix[3].y * 2.3;
float ang = sin(uTime * 1.3 + ph) * uSway;
float py = transformed.y - 0.6;
transformed.xy = vec2(cos(ang) * transformed.x - sin(ang) * py, sin(ang) * transformed.x + cos(ang) * py + 0.6);
#endif`)
    }
    this.mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1.5), mat, MAX)
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    this.mesh.frustumCulled = false
    const white = new THREE.Color(1, 1, 1)
    for (let i = 0; i < MAX; i++) this.mesh.setColorAt(i, white)
    const rod = new THREE.CylinderGeometry(0.02, 0.02, 1, 6)
    rod.rotateZ(Math.PI / 2)
    this.rods = new THREE.InstancedMesh(rod, new THREE.MeshStandardMaterial({ color: 0x34332f, metalness: 0.85, roughness: 0.38 }), 160)
    this.rods.frustumCulled = false
    const g = document.createElement('canvas')
    g.width = 64
    g.height = 4
    const gx = g.getContext('2d'), gr = gx.createLinearGradient(0, 0, 64, 0)
    gr.addColorStop(0, 'rgba(255,236,208,0)')
    gr.addColorStop(0.78, 'rgba(255,236,208,0.34)')
    gr.addColorStop(0.94, 'rgba(255,250,240,1)')
    gr.addColorStop(1, 'rgba(255,236,208,0)')
    gx.fillStyle = gr
    gx.fillRect(0, 0, 64, 4)
    this.beam = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(g), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false }))
    this.beam.renderOrder = 5
    this.rings = new THREE.InstancedMesh(new THREE.TorusGeometry(0.056, 0.014, 6, 18), new THREE.MeshStandardMaterial({ color: 0xd6b36c, metalness: 1, roughness: 0.3, envMapIntensity: 1.6 }), MAX)
    this.rings.frustumCulled = false
    this.lift = new THREE.Matrix4().makeTranslation(0, 0.6, 0.014)
    this.m4 = new THREE.Matrix4()
    this.group = new THREE.Group()
    this.group.add(this.rods, this.mesh, this.rings, this.beam)
    this.group.visible = false
    scene.add(this.group)
    this.o = new THREE.Object3D()
    this.col = new THREE.Color()
    this.key = ''
    this.nb = document.getElementById('n-bad')
    this.nf = document.getElementById('n-fix')
  }

  layout(vw, vh, S, ppw) {
    const small = vw < 768
    const wpx = Math.max(small ? 11 : 14, (small ? 14 : 23) * vw / (small ? 375 : 1440))
    this.S = S
    this.zEnd = wpx / (S * ppw)
    let cols = Math.ceil(vw / (PX * wpx)) + 8, rows = Math.ceil(vh / (PY * wpx)) + 4
    cols += 1 - cols % 2
    rows += 1 - rows % 2
    while (cols * rows > MAX) cols -= 2
    this.cols = cols
    this.rows = rows
    this.ci = (cols - 1) / 2
    this.cj = (rows - 1) / 2
    const n = cols * rows, mid = this.ci * rows + this.cj
    let s = 7
    const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647
    this.hole = new Uint8Array(n)
    this.bad = new Uint8Array(n)
    this.yaw = new Float32Array(n)
    this.roll = new Float32Array(n)
    this.dn = new Float32Array(n)
    this.mv = new Array(n).fill(null)
    this.cum = []
    this.mid = mid
    const maxd = Math.hypot(this.ci * PX, this.cj * PY)
    let count = 0
    for (let i = 0; i < cols; i++) {
      const heat = 0.04 + Math.pow(rnd(), 2.2) * 0.4
      for (let j = 0; j < rows; j++) {
        const id = i * rows + j
        this.yaw[id] = (rnd() - 0.5) * 0.5
        this.roll[id] = (rnd() - 0.5) * 0.07
        this.dn[id] = Math.hypot((i - this.ci) * PX, (j - this.cj) * PY) / maxd
        const a = rnd(), b = rnd()
        if (id === mid) continue
        if (a < 0.085) this.hole[id] = 1
        else if (b < heat) {
          this.bad[id] = 1
          count++
        }
      }
      this.cum.push(count)
    }
    const taken = new Uint8Array(n)
    this.moves = 0
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        const id = i * rows + j
        if (!this.bad[id] || rnd() > 0.8) continue
        let to = -1
        for (let k = 0; k < 14 && to < 0; k++) {
          const i2 = Math.floor(rnd() * cols), q = i2 * rows + j
          if (Math.abs(i2 - i) > 2 && this.hole[q] && !taken[q]) to = i2
        }
        if (to < 0) continue
        taken[to * rows + j] = 1
        this.mv[id] = { to, s: (i / cols) * 0.56 + rnd() * 0.26 }
        this.moves++
      }
    }
    this.mesh.count = n
    this.rings.count = n
    this.rods.count = rows
    this.key = ''
  }

  update(zp, p, now, off, heroShown, scroll) {
    const { o, col, cols, rows, ci, cj, mesh } = this
    const zoom = Math.exp(Math.log(this.zEnd) * smooth(zp))
    this.zoom = zoom
    const tilt = ramp(zp, 0.74, 1)
    this.group.scale.setScalar(this.S * zoom)
    this.group.position.y = off
    this.group.rotation.set(tilt * 0.05, tilt * -0.24, 0)
    this.time.value = now * 0.001
    this.sway.value = 0.04 + Math.min(0.2, Math.abs(scroll) * 2.4)
    const key = `${Math.round(zp * 4000)}|${Math.round(p * 4000)}|${heroShown}`
    if (key === this.key) return
    this.key = key
    const out = 1 - ramp(p, 0.93, 1), rev = clamp(zp / 0.6), dimK = ramp(zp, 0.5, 1)
    const scanP = clamp((p - 0.3) / 0.24), kB = clamp((p - 0.58) / 0.34)
    const sweep = scanP * (cols + 1), seen = Math.min(cols, Math.floor(sweep))
    let fixed = 0
    for (let i = 0; i < cols; i++) {
      const read = i < seen, head = i === seen && scanP > 0 && scanP < 1
      for (let j = 0; j < rows; j++) {
        const id = i * rows + j
        if (this.hole[id] || (id === this.mid && heroShown)) {
          o.scale.setScalar(0)
          o.updateMatrix()
          mesh.setMatrixAt(id, o.matrix)
          this.rings.setMatrixAt(id, o.matrix)
          continue
        }
        const a = Math.min(clamp((rev * 1.42 - this.dn[id]) / 0.24), clamp((out * 1.42 - this.dn[id]) / 0.24))
        let x = (i - ci) * PX, y = (cj - j) * PY, z = 0, ry = this.yaw[id], landed = false
        const m = this.mv[id]
        if (m && kB > m.s) {
          const e = clamp((kB - m.s) / 0.16), ee = smooth(e), dx = (m.to - i) * PX, arc = Math.sin(Math.PI * e)
          x += dx * ee
          y += arc * Math.min(Math.abs(dx) * 0.1, 3.4)
          z = arc * Math.min(Math.abs(dx) * 0.34, 30)
          ry += ee * Math.PI * 2
          landed = e >= 1
          if (landed) fixed++
        }
        o.position.set(x, y, z)
        o.rotation.set(0, ry, this.roll[id])
        o.scale.setScalar(a <= 0 ? 0 : back(a))
        o.updateMatrix()
        mesh.setMatrixAt(id, o.matrix)
        this.rings.setMatrixAt(id, this.m4.multiplyMatrices(o.matrix, this.lift))
        if (landed) col.setRGB(1.3, 1.26, 1.16)
        else if (head) col.setRGB(1.7, 1.7, 1.7)
        else if (this.bad[id] && read) col.setRGB(2.1, 0.13, 0.07)
        else if (read) col.setRGB(0.84, 0.84, 0.84)
        else col.setScalar(lerp(1, 0.4, dimK))
        mesh.setColorAt(id, col)
      }
    }
    mesh.instanceMatrix.needsUpdate = true
    this.rings.instanceMatrix.needsUpdate = true
    mesh.instanceColor.needsUpdate = true
    for (let j = 0; j < rows; j++) {
      o.position.set(0, (cj - j) * PY + 0.95, -0.03)
      o.rotation.set(0, 0, 0)
      o.scale.set(cols * PX * rev * out, 1, 1)
      o.updateMatrix()
      this.rods.setMatrixAt(j, o.matrix)
    }
    this.rods.instanceMatrix.needsUpdate = true
    const lit = scanP > 0 && scanP < 1
    this.beam.visible = lit
    if (lit) {
      this.beam.position.set((sweep - ci - 2.6) * PX, 0, 0.5)
      this.beam.scale.set(6 * PX, rows * PY, 1)
      this.beam.material.opacity = Math.min(1, Math.sin(Math.PI * scanP) * 3)
    }
    this.fixed = fixed
    const nb = (seen ? this.cum[seen - 1] : 0).toLocaleString('en-US'), nf = fixed.toLocaleString('en-US')
    if (this.nb && this.nb.textContent !== nb) this.nb.textContent = nb
    if (this.nf && this.nf.textContent !== nf) this.nf.textContent = nf
  }
}

async function start() {
  const host = document.getElementById('n-gl')
  if (!host) return
  let renderer
  try {
    renderer = new THREE.WebGLRenderer({ canvas: host, alpha: true, antialias: true, powerPreference: 'high-performance' })
  } catch (e) {
    document.documentElement.classList.add('no-gl')
    return
  }
  await Promise.all([document.fonts.load('500 100px Suisse'), document.fonts.load('300 40px Suisse'), document.fonts.ready]).catch(() => {})
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 0.95
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap

  const scene = new THREE.Scene()
  const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 50)
  cam.position.set(0, 0, 8)
  const pm = new THREE.PMREMGenerator(renderer)
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture
  const key = new THREE.DirectionalLight(0xfff0dc, 2.2)
  key.position.set(-2.6, 5.2, 6)
  key.castShadow = true
  key.shadow.mapSize.set(2048, 2048)
  key.shadow.radius = 7
  key.shadow.bias = -0.0006
  Object.assign(key.shadow.camera, { left: -8, right: 8, top: 6, bottom: -6, near: 0.5, far: 24 })
  const rim = new THREE.PointLight(0xffb48a, 7, 14)
  rim.position.set(3, -0.4, -1.8)
  const cool = new THREE.PointLight(0x7c93b0, 9, 14)
  cool.position.set(-3.4, -1.6, 2.2)
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), new THREE.ShadowMaterial({ opacity: 0 }))
  floor.position.z = -0.3
  floor.receiveShadow = true
  scene.add(key, rim, cool, floor)

  const base = paper()
  const clipped = (img, wash) => sheet(x => {
    x.save()
    outline(x)
    x.clip('evenodd')
    x.drawImage(base, 0, 0)
    if (img) {
      x.globalCompositeOperation = 'multiply'
      x.drawImage(img, 0, 0)
    }
    x.globalCompositeOperation = 'source-over'
    if (wash) {
      x.fillStyle = wash
      x.fillRect(0, 0, W, H)
    }
    x.strokeStyle = 'rgba(255,253,247,0.6)'
    x.lineWidth = 7
    outline(x)
    x.stroke()
    x.restore()
  })
  const tex = (c, flip) => {
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 8
    if (flip) {
      t.wrapS = THREE.RepeatWrapping
      t.repeat.x = -1
      t.offset.x = 1
    }
    return t
  }
  const blankSheet = ART.blank()
  const plain = tex(clipped(blankSheet))
  const twineTex = tex(twine())
  twineTex.wrapS = twineTex.wrapT = THREE.RepeatWrapping
  const loopTex = twineTex.clone()
  loopTex.repeat.set(1, 14)
  loopTex.needsUpdate = true
  const grommet = new THREE.LatheGeometry([[0.047, -0.0066], [0.047, 0.004], [0.052, 0.0085], [0.062, 0.0105], [0.078, 0.009], [0.086, 0.004], [0.087, 0]].map(p => new THREE.Vector2(p[0], p[1])), 56)
  grommet.rotateX(Math.PI / 2)
  const path = new THREE.CatmullRomCurve3([[0, KNOT, 0], [0.004, 0.11, 0.017], [0, 0.05, 0.013], [0, 0.041, 0], [0, 0.05, -0.013], [-0.004, 0.11, -0.017]].map(p => new THREE.Vector3(...p)), true)
  shared = {
    base,
    twineTex,
    bump: new THREE.CanvasTexture(relief()),
    backTex: tex(sheet(x => {
      x.save()
      outline(x)
      x.clip('evenodd')
      x.fillStyle = '#131210'
      x.fillRect(0, 0, W, H)
      x.globalAlpha = 0.1
      x.drawImage(base, 0, 0)
      x.globalAlpha = 1
      x.drawImage(ART.back('#cbb07a'), 0, 0)
      x.restore()
    }), true),
    edgeTex: tex(clipped(null, 'rgba(255,253,247,0.5)')),
    brass: new THREE.MeshStandardMaterial({ color: 0xd6b36c, metalness: 1, roughness: 0.22, envMapIntensity: 1.7, side: THREE.DoubleSide }),
    jute: new THREE.MeshStandardMaterial({ map: loopTex, bumpMap: loopTex, bumpScale: 1.4, roughness: 1 }),
    juteDark: new THREE.MeshStandardMaterial({ map: loopTex, roughness: 1, color: 0x2a2824 }),
    depthMat: new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: plain, alphaTest: 0.5 }),
    grommet,
    loop: new THREE.TubeGeometry(path, 56, 0.0072, 7, true),
    knot: new THREE.TorusKnotGeometry(0.011, 0.0062, 48, 6, 2, 3),
    strand: new THREE.CylinderGeometry(0.0072, 0.0072, 1, 8, 1, true)
  }

  let vw = 1, vh = 1, halfH = 1, halfW = 1
  const topEl = document.getElementById('n-top'), heroEl = document.getElementById('n-hero'), readEl = document.getElementById('n-read'), openEl = document.getElementById('n-open'), soldEl = document.querySelector('[data-sold]')
  const wall = readEl && !still ? new Wall(scene, plain) : null
  const probe = document.createElement('div')
  probe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:100lvh;visibility:hidden;pointer-events:none'
  document.body.appendChild(probe)
  let pad = 0, shift = 0, doc = null
  const narrowOf = () => clamp(vw / vh / 1.5, 0.42, 1)
  const size = () => {
    if (coarse && vw === innerWidth && vh > 1) return
    vw = innerWidth
    vh = coarse ? Math.max(innerHeight, probe.offsetHeight) : innerHeight
    pad = coarse ? Math.round(vh * 0.14) : 0
    const ch = vh + pad * 2
    if (coarse) {
      host.style.inset = 'auto'
      host.style.left = '0'
      host.style.top = '0'
      host.style.height = ch + 'px'
      doc = null
    }
    renderer.setSize(vw, ch, false)
    cam.aspect = vw / ch
    cam.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(15)) * ch / vh))
    cam.updateProjectionMatrix()
    halfH = Math.tan(THREE.MathUtils.degToRad(15)) * 8
    halfW = halfH * vw / vh
    if (wall) wall.layout(vw, vh, 1.78 * narrowOf(), vh / (2 * halfH))
  }
  size()
  addEventListener('resize', size)
  const place = pinned => {
    if (!coarse) return
    const to = !pinned
    if (to !== doc) {
      doc = to
      host.style.position = to ? 'absolute' : 'fixed'
    }
    const top = to ? Math.max(0, Math.min(scrollY - pad, document.documentElement.scrollHeight - vh - pad * 2)) : -pad
    shift = to ? scrollY - pad - top : 0
    host.style.transform = `translate3d(0,${top}px,0)`
  }
  const wx = x => (x / vw * 2 - 1) * halfW
  const wy = y => -((y + shift) / vh * 2 - 1) * halfH
  const wl = l => l / vh * 2 * halfH

  const art = (id, c) => ({ id, c })
  const blank = art('blank', blankSheet)
  const move = art('move', ART.decision({ a: 'TODAY', b: '06:00', l1: 'Move 14', l2: '→ Store 4', rows: [['Linen shirt · size M'], ['Sell-through', '31% → 68%'], ['Margin, forecast', '+€420']], code: 'ZOE 0600 0412' }))
  const sold = art('sold', ART.decision({ a: 'TODAY', b: '18:30', l1: '9 of 14', l2: 'sold.', rows: [['Linen shirt · size M'], ['Store 4 · day one'], ['At full price', '9 / 9']], code: 'ZOE 1830 0412' }))

  const morning = [
    { a: 'TRANSFER', b: '06:00', l1: 'Move 14', l2: '→ Store 4', rows: [['Linen shirt · size M'], ['Sell-through', '31% → 68%'], ['Margin, forecast', '+€420']], code: 'ZOE 0600 0412' },
    { a: 'TRANSFER', b: '06:03', l1: 'Move 12', l2: '→ Store 11', rows: [['Leather sneaker · 41–42'], ['Store 11', 'sold out'], ['Store 5', '6 weeks of stock']], code: 'ZOE 0603 0412' },
    { a: 'TRANSFER', b: '06:05', l1: 'Move 46', l2: '→ Store 7', rows: [['Straight jeans · 28–30'], ['Store 7', 'sold out'], ['Margin, forecast', '+€1,932']], code: 'ZOE 0605 0412' },
    { a: 'PROMO', b: '06:09', l1: 'Discount', l2: '30% → 20%', size: 150, rows: [['Eau de parfum · 50 ml'], ['Extra sales at −30%', '+2%'], ['Verdict', '20% sells the same']], code: 'ZOE 0609 0412' },
    { a: 'TRANSFER', b: '06:14', l1: 'Move 1', l2: '→ Store 6', rows: [['Cream sofa · three-seat'], ['Here', '11 weeks, no sale'], ['Store 6', 'sold its last one']], code: 'ZOE 0614 0412' }
  ].map((d, i) => art('morning' + i, ART.decision(d)))
  const film = document.querySelector('.n-hero__film video'), SHOT = 3.5, SPIN = 1150
  let shot = 0, front = 0, spin = 0

  const tags = []
  const add = t => {
    tags.push(t)
    scene.add(t.root)
    return t
  }
  const hero = add(new Tag(-0.6))

  const slots = [...document.querySelectorAll('[data-tag]')].map((el, i) => {
    const d = JSON.parse(el.dataset.tag), mod = d.kind === 'module', res = +el.dataset.res || (mod ? 0.5 : 0.75)
    const light = el.hasAttribute('data-light')
    const t = add(new Tag(0, res, light))
    const a = mod ? art('m' + i, ART.module(d, res)) : art('d' + i, ART.decision({ ...d, hold: !d.plain }, res))
    const o = { el, t, d, a, light, hold: 0, done: 0, hover: 0, on: true, cord: +el.dataset.cord || 120 }
    el.addEventListener('pointerenter', () => {
      o.hover = 1
      t.kick((Math.random() - 0.5) * 0.01, 0.014)
    })
    el.addEventListener('pointerleave', () => { o.hover = 0 })
    el.addEventListener('focus', () => { o.hover = 1 })
    el.addEventListener('blur', () => { o.hover = 0 })
    el.__slot = o
    return o
  })

  let mx = -9999, my = -9999, lmx = null, wind = 0, ly = scrollY, last = performance.now(), shade = 0
  addEventListener('mousemove', e => {
    mx = e.clientX
    my = e.clientY
    if (lmx !== null) wind += clamp((e.clientX - lmx) * 0.0005, -0.028, 0.028)
    lmx = e.clientX
  }, { passive: true })
  const env = { still, wind: 0, scroll: 0, halfH, near: p => Math.hypot(mx - (p.x / halfW * 0.5 + 0.5) * vw, my - (-p.y / halfH * 0.5 + 0.5) * vh) < vh * 0.4 }

  const frame = now => {
    requestAnimationFrame(frame)
    if (drawer && drawer.classList.contains('is-on')) return
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    const dy = scrollY - ly
    ly = scrollY
    env.wind = wind
    env.scroll = clamp(dy * (coarse ? 0.0003 : 0.0009), -0.06, 0.06)
    env.halfH = halfH
    wind *= 0.82
    const narrow = narrowOf(), tall = vw < vh, S = 1.78 * narrow
    const day = clamp(((window.__min || 358) - 358) / 182)
    renderer.toneMappingExposure = lerp(0.9, 1.06, day)
    let any = false, walled = false, lit = 0, pinned = false

    shift = 0
    const rail = wy(topEl.offsetHeight)
    hero.root.visible = false
    hero.pose.fast = false
    hero.pose.cord = null
    const hr = heroEl.getBoundingClientRect()
    if (wall) {
      const r = readEl.getBoundingClientRect(), span = r.height - vh
      const zp = clamp((vh * 0.5 - r.top) / (vh * 0.5 + span * 0.26))
      const p = clamp(-r.top / span)
      walled = zp > 0 && p < 1
      wall.group.visible = walled
      if (walled) {
        const off = 0
        const zoom = Math.exp(Math.log(wall.zEnd) * smooth(zp)), shown = zoom > 0.1
        wall.update(zp, p, now, off, shown, env.scroll)
        readEl.style.setProperty('--t', (ramp(p, 0.25, 0.32) * (1 - ramp(p, 0.9, 0.96))).toFixed(3))
        readEl.classList.toggle('is-b', wall.fixed > 0)
        pinned = true
        if (shown) {
          const s = S * zoom
          hero.pose.s = s
          hero.pose.x = 0
          hero.pose.yaw = 0
          hero.pose.y = 0.6 * s + off
          hero.pose.fast = true
          hero.pose.cord = lerp(Math.max(0.05, rail - hero.pose.y - KNOT * s), 0.15 * s, ramp(1 - zoom, 0.02, 0.16))
          hero.print(move, 1)
          hero.root.visible = true
        }
      }
    }
    if (!walled && hr.bottom > -vh * 0.2) {
      const t = clamp(-hr.top / (hr.height - vh))
      const s = lerp(tall ? 1.5 : 1.22, 1.78, ramp(t, 0, 0.3)) * narrow
      hero.pose.s = s
      hero.pose.x = lerp(tall ? 0 : 0.2, 0, ramp(t, 0, 0.28)) * halfW
      const now3 = film && !film.paused ? Math.floor((film.currentTime + 0.35) / SHOT) % morning.length : shot
      if (now3 !== shot && t < 0.02 && !still) {
        shot = now3
        spin = now
      }
      const k = spin ? clamp((now - spin) / SPIN) : 1
      if (k === 1) spin = 0
      hero.pose.yaw = lerp(-0.42, Math.PI * 2, ramp(t, 0.02, 0.3)) + (k < 1 ? smooth(k) * Math.PI * 2 : 0)
      const want = t < 0.16 ? shot : -1
      if (want !== front && (hero.snap || still || t > 0.24 || Math.cos(hero.st.yaw) < 0.04)) front = want
      hero.pose.y = lerp(tall ? 0.34 : 0.3, 0, ramp(t, 0, 0.3)) * halfH + 0.6 * s + (wall ? 0 : ramp(t, 0.9, 1) * 6 * halfH)
      hero.pose.cord = Math.max(0.05, rail - hero.pose.y - KNOT * s)
      const p = ramp(t, 0.3, 0.62)
      if (p > 0) hero.print(move, p)
      else hero.print(front < 0 ? blank : morning[front], 1)
      hero.root.visible = true
      pinned = true
    } else if (!walled && openEl && soldEl) {
      const or = openEl.getBoundingClientRect()
      if (or.top < vh && or.bottom > 0) {
        const t = clamp(-or.top / (or.height - vh))
        pinned = or.top <= 0 && or.bottom >= vh
        const r = soldEl.getBoundingClientRect()
        const s = wl(r.height) / 1.5
        hero.pose.s = s
        hero.pose.x = wx(r.left + r.width / 2)
        hero.pose.yaw = tall ? 0 : -0.34
        hero.pose.y = wy(r.top) - 0.15 * s + (1 - ramp(t, 0.5, 0.74)) * 6 * halfH
        hero.pose.cord = Math.max(0.05, rail - hero.pose.y - KNOT * s)
        hero.print(sold, 1)
        hero.root.visible = true
      }
    }
    if (!hero.root.visible) hero.snap = true
    while (hero.st.yaw - hero.pose.yaw > Math.PI) hero.st.yaw -= Math.PI * 2
    while (hero.st.yaw - hero.pose.yaw < -Math.PI) hero.st.yaw += Math.PI * 2
    place(pinned)

    slots.forEach((o, n) => {
      const r = o.el.getBoundingClientRect()
      if (walled || !(r.bottom > -vh * 0.3 && r.top < vh * 1.3 && r.width > 0)) {
        o.t.root.visible = false
        o.t.snap = true
        o.met = false
        return
      }
      const s = wl(r.height) / 1.5
      o.t.pose.s = s * (1 + o.hover * 0.018) * (o.on ? 1 : 0.92)
      o.t.pose.x = wx(r.left + r.width / 2)
      o.t.pose.y = wy(r.top) - 0.15 * s
      o.t.pose.cord = wl(o.cord * vw / (vw < 768 ? 375 : 1440))
      const seen = ramp((vh * 0.94 - r.top - (n % 3) * vh * 0.05) / (vh * 0.5), 0, 1), face = ramp(seen, 0, 0.7)
      o.t.pose.yaw = lerp(n % 2 ? 1.2 : -1.2, o.on ? (o.hover ? 0 : o.d.yaw || 0) : 0.62, face)
      o.t.pose.dim = o.on ? 1 : 0.2
      o.t.pose.fast = true
      o.t.pose.lock = true
      if (!o.met && seen > 0.04) {
        o.met = true
        o.t.kick(n % 2 ? 0.05 : -0.05, 0)
      }
      if (o.d.kind === 'module') o.t.print(o.a, seen)
      else {
        const hk = o.done ? 0 : clamp(o.hold), sk = o.done ? clamp((now - o.done) / 190) : 0
        o.t.print(o.a, seen, {
          key: `${Math.round(hk * 40)}|${Math.round(sk * 20)}|${o.done ? 1 : 0}`,
          draw: x => {
            if (seen < 1 || o.d.plain) return
            if (o.d.sealed) return stamp(x, 1, o.d.sealed, o.d.seal)
            if (!o.done) holdBox(x, hk)
            else stamp(x, sk, 'APPROVED', o.d.seal)
          }
        })
      }
      o.t.root.visible = true
      lit = o.light ? 0.4 : 1
    })

    shade += ((hero.root.visible ? 0 : lit) * 0.62 - shade) * Math.min(1, dt * 4)
    floor.material.opacity = shade
    floor.visible = shade > 0.01
    tags.forEach(t => {
      if (!t.root.visible) return
      any = true
      t.update(dt, now, env)
    })
    if (!any && !walled) {
      if (host.dataset.on !== '0') {
        renderer.clear()
        host.dataset.on = '0'
      }
      return
    }
    host.dataset.on = '1'
    renderer.render(scene, cam)
  }
  tags.forEach(t => {
    t.print(blank, 1)
    t.root.visible = true
  })
  if (wall) wall.group.visible = true
  floor.material.opacity = 0.5
  renderer.compile(scene, cam)
  renderer.render(scene, cam)
  renderer.clear()
  tags.forEach(t => { t.root.visible = false })
  if (wall) wall.group.visible = false
  requestAnimationFrame(frame)
  document.documentElement.classList.add('has-gl')
  if (wall) document.documentElement.classList.add('has-wall')
}

start()
