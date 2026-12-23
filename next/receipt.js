(() => {
  const F = {
    A: '01110 10001 10001 11111 10001 10001 10001', B: '11110 10001 10001 11110 10001 10001 11110', C: '01110 10001 10000 10000 10000 10001 01110', D: '11110 10001 10001 10001 10001 10001 11110',
    E: '11111 10000 10000 11110 10000 10000 11111', F: '11111 10000 10000 11110 10000 10000 10000', G: '01110 10001 10000 10111 10001 10001 01111', H: '10001 10001 10001 11111 10001 10001 10001',
    I: '01110 00100 00100 00100 00100 00100 01110', J: '00111 00010 00010 00010 00010 10010 01100', K: '10001 10010 10100 11000 10100 10010 10001', L: '10000 10000 10000 10000 10000 10000 11111',
    M: '10001 11011 10101 10101 10001 10001 10001', N: '10001 11001 10101 10011 10001 10001 10001', O: '01110 10001 10001 10001 10001 10001 01110', P: '11110 10001 10001 11110 10000 10000 10000',
    Q: '01110 10001 10001 10001 10101 10010 01101', R: '11110 10001 10001 11110 10100 10010 10001', S: '01111 10000 10000 01110 00001 00001 11110', T: '11111 00100 00100 00100 00100 00100 00100',
    U: '10001 10001 10001 10001 10001 10001 01110', V: '10001 10001 10001 10001 10001 01010 00100', W: '10001 10001 10001 10101 10101 11011 10001', X: '10001 10001 01010 00100 01010 10001 10001',
    Y: '10001 10001 01010 00100 00100 00100 00100', Z: '11111 00001 00010 00100 01000 10000 11111',
    0: '01110 10001 10011 10101 11001 10001 01110', 1: '00100 01100 00100 00100 00100 00100 01110', 2: '01110 10001 00001 00010 00100 01000 11111', 3: '11111 00010 00100 00010 00001 10001 01110',
    4: '00010 00110 01010 10010 11111 00010 00010', 5: '11111 10000 11110 00001 00001 10001 01110', 6: '00110 01000 10000 11110 10001 10001 01110', 7: '11111 00001 00010 00100 01000 01000 01000',
    8: '01110 10001 10001 01110 10001 10001 01110', 9: '01110 10001 10001 01111 00001 00010 01100',
    '.': '00000 00000 00000 00000 00000 01100 01100', ',': '00000 00000 00000 00000 01100 00100 01000', ':': '00000 01100 01100 00000 01100 01100 00000', '-': '00000 00000 00000 11111 00000 00000 00000',
    _: '00000 00000 00000 00000 00000 00000 11111', '/': '00000 00001 00010 00100 01000 10000 00000', '%': '11000 11001 00010 00100 01000 10011 00011', '+': '00000 00100 00100 11111 00100 00100 00000',
    '=': '00000 00000 11111 00000 11111 00000 00000', '*': '00000 00100 10101 01110 10101 00100 00000', '?': '01110 10001 00001 00010 00100 00000 00100', '!': '00100 00100 00100 00100 00100 00000 00100',
    '(': '00010 00100 01000 01000 01000 00100 00010', ')': '01000 00100 00010 00010 00010 00100 01000', "'": '01100 00100 01000 00000 00000 00000 00000', '"': '01010 01010 01010 00000 00000 00000 00000',
    '>': '01000 00100 00010 00001 00010 00100 01000', '<': '00010 00100 01000 10000 01000 00100 00010', '€': '00110 01001 11100 01000 11100 01001 00110',
    '·': '00000 00000 01100 01100 00000 00000 00000', '×': '00000 10001 01010 00100 01010 10001 00000', '&': '01100 10010 10100 01000 10101 10010 01101', '#': '01010 01010 11111 01010 11111 01010 01010',
  }
  const G = {}
  Object.keys(F).forEach(k => {
    G[k] = F[k].split(' ').map(r => [...r].map(Number))
  })
  const SWAP = { '–': '-', '—': '-', '−': '-', '’': "'", '‘': "'", '“': '"', '”': '"', '…': '.', '→': '->' }
  const norm = s => [...[...String(s == null ? '' : s).toUpperCase()].map(c => SWAP[c] || c).join('')].map(c => (G[c] ? c : ' ')).join('').replace(/\s+/g, ' ').trim()
  const INK = { k: [27, 26, 34], r: [200, 44, 24], p: [247, 244, 236] }
  const TEXT = 10, PAD = 5

  function rng(seed) {
    let a = seed >>> 0
    return () => {
      a = (a + 0x6d2b79f5) >>> 0
      let t = a
      t = Math.imul(t ^ (t >>> 15), t | 1)
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
  }

  function wrap(s, n) {
    const out = []
    let cur = ''
    s.split(' ').forEach(w => {
      if (cur && (cur + ' ' + w).length > n) {
        out.push(cur)
        cur = w
      } else cur = cur ? cur + ' ' + w : w
    })
    if (cur) out.push(cur)
    return out
  }

  function plan(j, cols) {
    const rows = []
    const text = (l, r, o) => rows.push({ t: 'text', l: l || '', r: r || '', ...o })
    const pair = (l, r, o) => {
      const room = cols - (r ? r.length + 2 : 0)
      const ls = wrap(l, Math.max(8, room))
      ls.forEach((x, i) => text(x, i === 0 ? r : '', o))
    }
    rows.push({ t: 'logo' })
    rows.push({ t: 'mid', s: 'AI EMPLOYEE FOR RETAIL' })
    rows.push({ t: 'gap', n: 5 })
    pair(norm(j.head), 'SAMPLE', {})
    rows.push({ t: 'rule', ch: '-' })
    if (j.bars) {
      const left = Math.min(cols - 14, Math.max(...j.bars.map(b => norm(b.l).length)) + 1), right = Math.max(...j.bars.map(b => norm(b.v).length)) + 1
      rows.push({ t: 'gap', n: 2 })
      j.bars.forEach(b => rows.push({ t: 'graph', l: norm(b.l).slice(0, left - 1), r: norm(b.v), from: left * 6, wide: (cols - left - right) * 6, f: Math.min(1, b.f), m: b.m, red: !!b.hot }))
      rows.push({ t: 'gap', n: 4 })
      if (j.rows.length) rows.push({ t: 'rule', ch: '-' })
    }
    j.rows.forEach(r => {
      const red = !!r[3]
      pair(norm(r[0]), norm(r[2]), { red, bold: true })
      if (r[1]) wrap(norm(r[1]), cols - 2).forEach(x => text('  ' + x, '', { red }))
      rows.push({ t: 'gap', n: 3 })
    })
    rows.push({ t: 'rule', ch: '=' })
    const a = norm(j.total[0]), b = norm(j.total[1] || '')
    if (a.length + b.length + 2 <= cols) text(a, b, { bold: true })
    else {
      text(a, '', {})
      text('', b, { bold: true })
    }
    rows.push({ t: 'gap', n: 5 })
    if (j.act) {
      rows.push({ t: 'bar', l: norm(j.act), r: '>>' })
      rows.push({ t: 'gap', n: 8 })
    }
    rows.push({ t: 'code', s: norm(j.head) + norm(j.total[0]) })
    rows.push({ t: 'mid', s: 'ZOE ' + String(j.head.replace(/\D/g, '') || '0412').padStart(4, '0').slice(0, 4) + ' 0412' })
    rows.push({ t: 'gap', n: 5 })
    rows.push({ t: 'mid', s: 'ZOE PREPARES. YOU DECIDE.' })
    let y = 9
    rows.forEach(r => {
      r.y = y
      y += r.t === 'gap' ? r.n : r.t === 'logo' ? 21 : r.t === 'bar' ? 13 : r.t === 'code' ? 20 : r.t === 'graph' ? 11 : TEXT
    })
    return { rows, h: y + 10 }
  }

  let tile = null
  function grainTile() {
    if (tile) return tile
    tile = document.createElement('canvas')
    tile.width = tile.height = 256
    const x = tile.getContext('2d'), d = x.createImageData(256, 256), r = rng(7)
    for (let i = 0; i < d.data.length; i += 4) {
      const v = r()
      d.data[i] = d.data[i + 1] = d.data[i + 2] = v > 0.5 ? 255 : 60
      d.data[i + 3] = Math.abs(v - 0.5) * 34
    }
    x.putImageData(d, 0, 0)
    return tile
  }

  function sprite(size, c) {
    const s = document.createElement('canvas')
    s.width = s.height = size
    const x = s.getContext('2d'), g = x.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
    g.addColorStop(0, `rgba(${c},1)`)
    g.addColorStop(0.55, `rgba(${c},0.96)`)
    g.addColorStop(0.82, `rgba(${c},0.42)`)
    g.addColorStop(1, `rgba(${c},0)`)
    x.fillStyle = g
    x.fillRect(0, 0, size, size)
    return s
  }

  function draw(canvas, j, seed) {
    const W = canvas.parentElement.clientWidth
    if (!W) return 0
    const cols = W < 420 ? 32 : 42
    const p = W / (cols * 6 - 1 + PAD * 2)
    const { rows, h } = plan(j, cols)
    const H = Math.round(h * p)
    const d = Math.min(3, Math.max(2, devicePixelRatio || 1))
    canvas.width = Math.round(W * d)
    canvas.height = Math.round(H * d)
    canvas.style.height = H + 'px'
    const x = canvas.getContext('2d'), r = rng(1000 + seed * 97)
    x.setTransform(d, 0, 0, d, 0, 0)

    const tooth = p * 2.6, amp = p * 1.5, skew = (r() - 0.5) * p * 3
    const edge = []
    for (let i = 0; i * tooth <= W + tooth; i++) edge.push([i * tooth + (r() - 0.5) * tooth * 0.3, amp * (0.55 + r() * 0.6)])
    const top = X => 1 + (skew > 0 ? skew * (X / W) : -skew * (1 - X / W))
    const bot = X => H - 1 - amp - (skew > 0 ? skew * (1 - X / W) : -skew * (X / W)) * 0.6
    x.beginPath()
    x.moveTo(0.5, top(0) + amp)
    edge.forEach(([ex, ea], i) => {
      x.lineTo(Math.min(W - 0.5, Math.max(0.5, ex - tooth / 2)), top(ex) + (i % 2 ? ea * 0.2 : ea))
      x.lineTo(Math.min(W - 0.5, Math.max(0.5, ex)), top(ex) + (i % 2 ? ea : ea * 0.12))
    })
    x.lineTo(W - 0.5 - r() * 0.6, H * 0.33)
    x.lineTo(W - 0.5, H * 0.7)
    for (let i = edge.length - 1; i >= 0; i--) {
      const [ex, ea] = edge[i]
      x.lineTo(Math.min(W - 0.5, Math.max(0.5, ex)), bot(ex) + (i % 2 ? ea * 0.15 : ea))
      x.lineTo(Math.min(W - 0.5, Math.max(0.5, ex - tooth / 2)), bot(ex) + (i % 2 ? ea : ea * 0.2))
    }
    x.lineTo(0.5 + r() * 0.6, H * 0.62)
    x.closePath()
    x.save()
    x.clip()

    const base = x.createLinearGradient(0, 0, W, 0)
    base.addColorStop(0, '#ece8dd')
    base.addColorStop(0.08, '#f4f1e8')
    base.addColorStop(0.5, '#f7f4ec')
    base.addColorStop(0.93, '#f3efe5')
    base.addColorStop(1, '#e9e4d8')
    x.fillStyle = base
    x.fillRect(0, 0, W, H)
    x.globalAlpha = 0.9
    x.fillStyle = x.createPattern(grainTile(), 'repeat')
    x.save()
    x.scale(0.5, 0.5)
    x.fillRect(0, 0, W * 2, H * 2)
    x.restore()
    x.globalAlpha = 1
    x.lineCap = 'round'
    for (let i = 0; i < W * H / 260; i++) {
      const fx = r() * W, fy = r() * H, a = r() * Math.PI, l = 2 + r() * 7, light = r() > 0.45
      x.strokeStyle = light ? `rgba(255,254,248,${0.18 + r() * 0.3})` : `rgba(120,104,78,${0.05 + r() * 0.09})`
      x.lineWidth = 0.35 + r() * 0.5
      x.beginPath()
      x.moveTo(fx, fy)
      x.quadraticCurveTo(fx + Math.cos(a) * l * 0.5 + (r() - 0.5) * 2, fy + Math.sin(a) * l * 0.5 + (r() - 0.5) * 2, fx + Math.cos(a) * l, fy + Math.sin(a) * l)
      x.stroke()
    }

    const want = h * (0.5 + r() * 0.14), gaps = rows.filter(q => q.t === 'gap' && q.n >= 3).map(q => q.y + q.n / 2 - 1.5)
    const fold = Math.round(gaps.reduce((a, b) => (Math.abs(b - want) < Math.abs(a - want) ? b : a), gaps[0]) * p) + 0.5
    const sp = Math.ceil(p * d * 1.42), inks = { k: sprite(sp, INK.k.join(',')), r: sprite(sp, INK.r.join(',')), p: sprite(Math.ceil(p * d * 1.7), INK.p.join(',')) }
    const wear = [0.3 + r() * 0.4, 6 + r() * 5, r() * 6, 0.08 + r() * 0.08]
    const dead = Math.floor(r() * (cols * 6))
    const dot = (cx, cy, ink, k) => {
      const px = (PAD + cx) * p, py = cy * p
      if (Math.abs(py + p / 2 - fold) < p * 0.5 && r() < 0.3) return
      if (Math.round(cx) === dead && r() < 0.55) return
      if (r() < 0.012) return
      const band = 1 - wear[3] * (0.5 + 0.5 * Math.sin(cx / wear[1] + wear[2])) - (Math.abs(cx / (cols * 6) - wear[0]) < 0.09 ? 0.1 : 0)
      x.globalAlpha = Math.max(0.3, Math.min(1, k * band * (0.78 + r() * 0.22)))
      const jx = (r() - 0.5) * p * 0.14, jy = (r() - 0.5) * p * 0.14, s = sp / d
      x.drawImage(inks[ink], px + jx - s / 2 + p / 2, py + jy - s / 2 + p / 2, s, s)
    }
    const glyph = (ch, cx, cy, ink, k, bold, scale) => {
      const g = G[ch]
      if (!g) return
      const s = scale || 1
      for (let gy = 0; gy < 7; gy++) for (let gx = 0; gx < 5; gx++) {
        if (!g[gy][gx]) continue
        for (let sy = 0; sy < s; sy++) for (let sx = 0; sx < s; sx++) {
          dot(cx + gx * s + sx, cy + gy * s + sy, ink, k)
          if (bold) dot(cx + gx * s + sx + 0.42, cy + gy * s + sy, ink, k * 0.86)
        }
      }
    }
    const line = (s, col, cy, ink, k, bold) => [...s].forEach((ch, i) => glyph(ch, (col + i) * 6, cy, ink, k, bold))

    rows.forEach(row => {
      const k = 0.84 + r() * 0.16, ink = row.red ? 'r' : 'k'
      if (row.t === 'text') {
        if (row.l) line(row.l, 0, row.y, ink, k, row.bold && !row.r)
        if (row.r) line(row.r, cols - row.r.length, row.y, ink, k, row.bold)
      } else if (row.t === 'graph') {
        line(row.l, 0, row.y, ink, k)
        line(row.r, cols - row.r.length, row.y, ink, k, true)
        const w = Math.max(1, Math.round(row.wide * row.f)), at = row.m ? row.from + Math.round(row.wide * row.m) : -9
        for (let bx = 0; bx < w; bx++) for (let by = 1; by < 6; by++) {
          if (Math.abs(row.from + bx - at) < 2 || (!row.red && (bx + by) % 2)) continue
          dot(row.from + bx, row.y + by, ink, k)
        }
        if (row.m) for (let by = -1; by < 8; by++) dot(at, row.y + by, 'k', k)
      } else if (row.t === 'mid') line(row.s, Math.max(0, Math.floor((cols - row.s.length) / 2)), row.y, ink, k)
      else if (row.t === 'rule') line(row.ch.repeat(cols), 0, row.y - (row.ch === '=' ? 0 : 1), 'k', k * 0.9)
      else if (row.t === 'bar') {
        const on = new Set(), put = (s, col) => [...s].forEach((ch, i) => (G[ch] || []).forEach((gr, gy) => gr.forEach((v, gx) => v && on.add(((col + i) * 6 + gx) + ':' + (gy + 3)))))
        put(row.l, 2)
        put(row.r, cols - 2 - row.r.length)
        for (let by = 0; by < 13; by++) for (let bx = 0; bx < cols * 6 - 1; bx++) {
          dot(bx, row.y + by, 'r', k)
          if (by % 2 === 0) dot(bx + 0.4, row.y + by, 'r', k * 0.7)
        }
        const s2 = inks.p.width / d
        on.forEach(key => {
          const [bx, by] = key.split(':').map(Number)
          x.globalAlpha = 0.9 + r() * 0.1
          x.drawImage(inks.p, (PAD + bx) * p + p / 2 - s2 / 2, (row.y + by) * p + p / 2 - s2 / 2, s2, s2)
        })
      } else if (row.t === 'code') {
        let bx = Math.floor(cols * 6 * 0.12)
        const end = cols * 6 - bx, q = rng([...row.s].reduce((n, c) => n * 31 + c.charCodeAt(0) >>> 0, 7))
        let ink2 = true
        while (bx < end) {
          const wdt = q() < 0.34 ? 3 : q() < 0.5 ? 2 : 1
          if (ink2) for (let i = 0; i < wdt && bx + i < end; i++) for (let by = 0; by < 16; by++) dot(bx + i, row.y + by, 'k', k)
          bx += wdt
          ink2 = !ink2
        }
      }
    })

    x.globalAlpha = 1
    const logo = rows.find(q => q.t === 'logo'), size = p * 20
    x.font = `500 ${size}px Suisse, 'Helvetica Neue', Arial, sans-serif`
    x.textAlign = 'center'
    x.textBaseline = 'alphabetic'
    x.fillStyle = 'rgba(22,21,28,0.93)'
    x.save()
    x.translate(W / 2, (logo.y + 15.5) * p)
    if ('letterSpacing' in x) x.letterSpacing = `${-size * 0.07}px`
    x.fillText('zoe', 0, 0)
    x.restore()

    const shade = x.createLinearGradient(0, 0, 0, H)
    shade.addColorStop(0, 'rgba(70,58,36,0.10)')
    shade.addColorStop(0.07, 'rgba(70,58,36,0)')
    shade.addColorStop(0.3, 'rgba(70,58,36,0.045)')
    shade.addColorStop(0.46, 'rgba(70,58,36,0)')
    shade.addColorStop(0.8, 'rgba(70,58,36,0.02)')
    shade.addColorStop(1, 'rgba(70,58,36,0.13)')
    x.fillStyle = shade
    x.fillRect(0, 0, W, H)
    const lift = x.createLinearGradient(0, 0, 0, H)
    lift.addColorStop(0.1, 'rgba(255,255,255,0)')
    lift.addColorStop(0.18, 'rgba(255,255,255,0.2)')
    lift.addColorStop(0.26, 'rgba(255,255,255,0)')
    lift.addColorStop(0.6, 'rgba(255,255,255,0)')
    lift.addColorStop(0.68, 'rgba(255,255,255,0.16)')
    lift.addColorStop(0.76, 'rgba(255,255,255,0)')
    x.fillStyle = lift
    x.fillRect(0, 0, W, H)
    x.fillStyle = 'rgba(255,255,255,0.55)'
    x.fillRect(0, fold - 1.6, W, 1.1)
    x.fillStyle = 'rgba(64,52,30,0.13)'
    x.fillRect(0, fold - 0.5, W, 1)
    const soft = x.createLinearGradient(0, fold, 0, fold + p * 9)
    soft.addColorStop(0, 'rgba(64,52,30,0.07)')
    soft.addColorStop(1, 'rgba(64,52,30,0)')
    x.fillStyle = soft
    x.fillRect(0, fold + 0.5, W, p * 9)
    x.restore()
    x.strokeStyle = 'rgba(116,100,74,0.3)'
    x.lineWidth = 0.6
    x.stroke()
    return rows.length
  }

  function mount(canvas, j, seed) {
    const go = () => draw(canvas, j, seed || 0)
    let n = go()
    if (document.fonts && document.fonts.load) document.fonts.load('500 40px Suisse').then(go)
    if (!canvas.__ro && window.ResizeObserver) {
      let w = canvas.parentElement.clientWidth
      canvas.__ro = new ResizeObserver(() => {
        const now = canvas.parentElement.clientWidth
        if (now === w || !canvas.__job) return
        w = now
        draw(canvas, canvas.__job[0], canvas.__job[1])
      })
      canvas.__ro.observe(canvas.parentElement)
    }
    canvas.__job = [j, seed || 0]
    return n
  }

  window.zoeReceipt = mount
  const auto = () => document.querySelectorAll('[data-rec]').forEach((el, i) => {
    const c = el.querySelector('canvas')
    if (!c) return
    el.classList.add('is-on')
    mount(c, JSON.parse(el.dataset.rec), +(el.dataset.seed || i))
  })
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto)
  else auto()
})()
