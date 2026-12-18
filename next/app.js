(() => {
  const $ = (s, r = document) => r.querySelector(s)
  const $$ = (s, r = document) => [...r.querySelectorAll(s)]
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches
  const prog = new Map()

  function films() {
    const io = new IntersectionObserver(es => {
      es.forEach(e => {
        if (e.isIntersecting) e.target.play().catch(() => {})
        else e.target.pause()
      })
    }, { rootMargin: '20% 0px' })
    $$('video[loop]').forEach(v => io.observe(v))
  }

  function clock() {
    const time = $('#n-time'), chap = $('#n-chap'), top = $('#n-top'), line = $('#n-line')
    const mins = s => {
      const [h, m] = s.split(':').map(Number)
      return h * 60 + m
    }
    const marks = $$('[data-t]').map(el => ({ el, min: mins(el.dataset.t), name: el.dataset.ch }))
    const links = $$('a', line).map(el => ({ el, min: mins(el.dataset.at) }))
    const last = links.length - 1
    const lights = $$('.n-light')
    let shown = '', on = null, was = 0
    return () => {
      const vh = innerHeight, y = scrollY + vh * 0.4
      const tops = marks.map(m => m.el.getBoundingClientRect().top + scrollY)
      let i = 0
      while (i < marks.length - 1 && y >= tops[i + 1]) i++
      const a = marks[i], b = marks[i + 1]
      const k = b ? clamp((y - tops[i]) / (tops[i + 1] - tops[i])) : 0
      const min = Math.round(a.min + (b ? (b.min - a.min) * k : 0))
      const txt = String(min / 60 | 0).padStart(2, '0') + ':' + String(min % 60).padStart(2, '0')
      if (txt !== shown) {
        time.textContent = txt
        shown = txt
      }
      if (chap.textContent !== a.name) chap.textContent = a.name
      window.__min = min
      if (min !== was) {
        if (window.__snd && was && was < 540 && min >= 540) window.__snd('bell')
        was = min
      }
      let c = 0
      links.forEach((l, n) => {
        if (l.min <= min) c = n
      })
      const cur = links[c], nxt = links[c + 1]
      line.style.setProperty('--x', ((c + (nxt ? clamp((min - cur.min) / (nxt.min - cur.min)) : 0)) / last).toFixed(4))
      if (cur !== on) {
        links.forEach((l, n) => l.el.classList.toggle('is-on', n <= c))
        on = cur
      }
      const bar = top.offsetHeight
      const over = at => lights.some(l => {
        const r = l.getBoundingClientRect()
        return r.top <= at && r.bottom > at
      })
      top.classList.toggle('is-solid', scrollY > vh * 0.5)
      top.classList.toggle('is-light', over(bar * 0.5))
      line.classList.toggle('is-light', over(bar))
    }
  }

  function pins() {
    const els = $$('[data-prog]').map(el => ({ el, v: 0 }))
    return () => {
      const vh = innerHeight
      els.forEach(o => {
        const r = o.el.getBoundingClientRect()
        const t = still ? 1 : clamp(-r.top / (r.height - vh))
        o.v += (t - o.v) * 0.16
        if (Math.abs(t - o.v) < 0.0008) o.v = t
        prog.set(o.el, o.v)
        o.el.style.setProperty('--p', o.v.toFixed(4))
        o.el.style.setProperty('--q', clamp(o.v / 0.48).toFixed(4))
        o.el.style.setProperty('--p1', clamp((o.v - 0.3) / 0.45).toFixed(4))
        o.el.style.setProperty('--p2', clamp((o.v - 0.76) / 0.22).toFixed(4))
      })
    }
  }

  function grid() {
    const c = $('#n-grid'), sec = $('#n-read'), nb = $('#n-bad'), nf = $('#n-fix')
    if (!c) return () => {}
    const x = c.getContext('2d')
    const fmt = n => n.toLocaleString('en-US')
    let cols = 0, rows = 0, cell = 0, st = 0, ox = 0, oy = 0, d = 1, bad = [], cum = [], moves = [], mark = [], last = -1
    const size = () => {
      d = Math.min(2, devicePixelRatio || 1)
      const small = innerWidth < 768
      c.width = Math.round(c.clientWidth * d)
      c.height = Math.round(c.clientHeight * d)
      const u = innerWidth / (small ? 375 : 1440) * d
      cell = (small ? 8 : 13) * u
      const gap = (small ? 5 : 7) * u
      st = cell + gap
      cols = Math.floor((c.width + gap) / st)
      rows = Math.floor((c.height + gap) / st)
      ox = (c.width - cols * st + gap) / 2
      oy = (c.height - rows * st + gap) / 2
      let s = 7
      const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647
      bad = new Uint8Array(cols * rows)
      mark = new Uint8Array(cols * rows)
      cum = []
      moves = []
      let n = 0
      for (let i = 0; i < cols; i++) {
        const heat = 0.05 + Math.pow(rnd(), 2.2) * 0.42
        for (let j = 0; j < rows; j++) {
          if (rnd() < heat) {
            bad[i * rows + j] = 1
            n++
          }
        }
        cum.push(n)
      }
      const taken = new Uint8Array(cols * rows)
      for (let i = 0; i < cols; i++) {
        for (let j = 0; j < rows; j++) {
          if (!bad[i * rows + j] || rnd() > 0.62) continue
          let to = -1
          for (let k = 0; k < 8 && to < 0; k++) {
            const i2 = Math.floor(rnd() * cols), q = i2 * rows + j
            if (Math.abs(i2 - i) > 2 && !bad[q] && !taken[q]) to = i2
          }
          if (to < 0) continue
          taken[to * rows + j] = 1
          moves.push({ i, j, to, s: (i / cols) * 0.6 + rnd() * 0.25 })
        }
      }
      last = -1
    }
    size()
    addEventListener('resize', size)
    const arc = (m, k, alpha, dot) => {
      const x0 = ox + m.i * st + cell / 2, x1 = ox + m.to * st + cell / 2, y0 = oy + m.j * st + cell / 2
      const lift = Math.min(Math.abs(x1 - x0) * 0.3, 150 * d)
      const pt = t => [x0 + (x1 - x0) * t, y0 - lift * 4 * t * (1 - t)]
      x.globalAlpha = alpha
      x.beginPath()
      x.moveTo(x0, y0)
      const n = Math.max(2, Math.round(22 * k))
      for (let i = 1; i <= n; i++) x.lineTo(...pt(k * i / n))
      x.stroke()
      if (dot) {
        const [px, py] = pt(k)
        x.globalAlpha = 1
        x.beginPath()
        x.arc(px, py, 3.2 * d, 0, 6.2832)
        x.fill()
      }
    }
    const root = document.documentElement
    return () => {
      if (root.classList.contains('has-wall')) return
      const r = sec.getBoundingClientRect()
      if (r.bottom < 0 || r.top > innerHeight) return
      const p = prog.get(sec) || 0, q = Math.round(p * 2400)
      if (q === last) return
      last = q
      const scan = clamp((p - 0.03) / 0.37), k = clamp((p - 0.5) / 0.4)
      const sweep = scan * (cols + 1), seen = Math.min(cols, Math.floor(sweep))
      sec.classList.toggle('is-b', p > 0.47)
      nb.textContent = fmt(seen ? cum[seen - 1] : 0)
      mark.fill(0)
      let fixed = 0
      moves.forEach(m => {
        m.k = (k - m.s) / 0.15
        if (m.k < 1) return
        fixed++
        mark[m.i * rows + m.j] = 1
        mark[m.to * rows + m.j] = 2
      })
      nf.textContent = fmt(fixed)
      x.globalAlpha = 1
      x.clearRect(0, 0, c.width, c.height)
      for (let i = 0; i < cols; i++) {
        const live = i < seen, head = i === seen && scan < 1
        for (let j = 0; j < rows; j++) {
          const id = i * rows + j, mk = mark[id]
          x.fillStyle = head ? '#fff' : !live ? 'rgba(235,229,214,0.06)' : mk === 2 ? '#c9a678' : bad[id] && mk !== 1 ? '#f0422a' : 'rgba(235,229,214,0.2)'
          x.fillRect(ox + i * st, oy + j * st, cell, cell)
        }
      }
      if (k <= 0) return
      x.strokeStyle = '#c9a678'
      x.fillStyle = '#ebe5d6'
      x.lineWidth = 1.1 * d
      moves.forEach(m => {
        if (m.k <= 0) return
        if (m.k >= 1) arc(m, 1, 0.11, false)
        else arc(m, m.k, 0.9, true)
      })
      x.globalAlpha = 1
    }
  }

  function approve() {
    const chips = $$('.n-sent span'), hint = $('#n-hint')
    const items = $$('[data-approve]').map((el, i) => ({ el, i, v: 0, down: false, ok: false, touch: false }))
    if (!items.length) return () => {}
    let done = 0, last = performance.now()
    const finish = s => {
      if (s.ok) return
      s.ok = true
      s.down = false
      const o = s.el.__slot
      if (o) {
        o.hold = 0
        o.d.seal = 'TODAY ' + $('#n-time').textContent
        o.done = performance.now()
        setTimeout(() => o.t.kick(-0.2, 0.55), 140)
      }
      setTimeout(() => window.__snd && window.__snd('stamp'), 120)
      s.el.classList.add('is-done')
      s.el.dataset.cur = 'Approved'
      s.el.setAttribute('aria-pressed', 'true')
      done++
      if (chips[s.i]) chips[s.i].classList.add('is-on')
      hint.textContent = `${done} of ${items.length} approved · ` + (done === items.length ? 'the files are on their way' : `${items.length - done} to go`)
    }
    items.forEach(s => {
      s.el.addEventListener('pointerdown', e => {
        if (e.pointerType === 'mouse' && e.button !== 0) return
        s.touch = e.pointerType !== 'mouse'
        s.down = !s.touch
      })
      ;['pointerup', 'pointerleave', 'pointercancel'].forEach(t => s.el.addEventListener(t, () => { s.down = false }))
      s.el.addEventListener('contextmenu', e => e.preventDefault())
      s.el.addEventListener('click', e => {
        if (e.detail === 0 || s.touch || !s.el.__slot) finish(s)
      })
    })
    return () => {
      const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000)
      last = now
      items.forEach(s => {
        if (s.ok) return
        s.v = clamp(s.v + (s.down ? dt / 0.62 : -dt / 0.28))
        const o = s.el.__slot
        if (o) o.hold = s.v
        if (s.v >= 1) finish(s)
      })
    }
  }

  function desks() {
    const btns = $$('.n-desks button'), slots = $$('.n-rod .n-slot'), h = $('#n-say-h'), p = $('#n-say-p'), shots = $$('.n-say__ph img')
    btns.forEach((b, n) => b.addEventListener('click', () => {
      if (b.classList.contains('is-on')) return
      btns.forEach(x => x.classList.toggle('is-on', x === b))
      if (window.__snd) window.__snd('tap')
      const on = b.dataset.desk.split(',').map(Number)
      slots.forEach((el, i) => {
        const yes = on.includes(i)
        el.classList.toggle('is-off', !yes)
        if (el.__slot) {
          el.__slot.on = yes
          el.__slot.t.kick((i % 2 ? 1 : -1) * 0.05, 0)
        }
      })
      h.textContent = b.dataset.h
      p.textContent = b.dataset.p
      shots.forEach((el, i) => el.classList.toggle('is-on', i === n))
      if (still) return
      ;[h, p].forEach((el, i) => el.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: i * 70, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }))
    }))
  }

  function live() {
    const list = $('.n-fields'), items = $$('li', list), band = $('.n-say')
    const on = el => items.forEach(x => x.classList.toggle('is-on', x === el))
    items.forEach(el => {
      el.addEventListener('pointerenter', e => e.pointerType === 'mouse' && on(el))
      el.addEventListener('focus', () => on(el))
      el.addEventListener('click', () => on(el))
    })
    if (still) return () => {}
    const rise = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return
      e.target.classList.add('is-in')
      rise.unobserve(e.target)
    }), { rootMargin: '0px 0px -12% 0px' })
    ;[band, list].forEach(el => {
      el.classList.add('n-rise')
      rise.observe(el)
    })
    const drift = [$('.n-say__ph'), ...items]
    return () => {
      const vh = innerHeight
      drift.forEach(el => {
        const r = el.getBoundingClientRect()
        if (r.bottom < -80 || r.top > vh + 80) return
        el.style.setProperty('--par', clamp((r.top + r.height / 2 - vh / 2) / vh, -1, 1).toFixed(3))
      })
    }
  }

  function rod() {
    const box = $('.n-rod'), track = $('.n-rod__in'), nav = $('.n-rodnav')
    if (!box || !track || !nav) return () => {}
    const slots = $$('.n-slot', track), dots = $$('u', nav), num = $('#n-rod-n'), btns = $$('button', nav)
    const narrow = matchMedia('(max-width: 767.98px)')
    let x = 0, to = 0, v = 0, idx = 0, drag = null, moved = false, anim = false, hint = still ? -1 : 0
    const stops = () => {
      const w = box.clientWidth, min = Math.min(0, w - track.scrollWidth)
      return slots.map(el => clamp(-(el.offsetLeft + el.offsetWidth / 2 - w / 2), min, 0))
    }
    const set = () => track.style.setProperty('--x', x.toFixed(1) + 'px')
    const mark = i => {
      idx = i
      num.textContent = '0' + (i + 1)
      dots.forEach((d, k) => d.classList.toggle('is-on', k === i))
      btns[0].disabled = i === 0
      btns[1].disabled = i === slots.length - 1
    }
    const go = i => {
      i = clamp(i, 0, slots.length - 1)
      to = stops()[i]
      mark(i)
      anim = true
      hint = -1
    }
    const near = pos => {
      const st = stops()
      let b = 0
      st.forEach((p, i) => {
        if (Math.abs(p - pos) < Math.abs(st[b] - pos)) b = i
      })
      return b
    }
    box.addEventListener('pointerdown', e => {
      if (!narrow.matches || (e.pointerType === 'mouse' && e.button)) return
      drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, sx: x, lx: e.clientX, lt: e.timeStamp, lock: false }
      v = 0
      moved = false
    })
    box.addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.id) return
      const dx = e.clientX - drag.x0, dy = e.clientY - drag.y0
      if (!drag.lock) {
        if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(dy)) return
        drag.lock = true
        drag.sx = x
        drag.x0 = e.clientX
        moved = true
        anim = false
        hint = -1
        box.setPointerCapture(e.pointerId)
        return
      }
      const st = stops(), min = st[st.length - 1]
      let nx = drag.sx + dx
      if (nx > 0) nx *= 0.35
      else if (nx < min) nx = min + (nx - min) * 0.35
      v = v * 0.6 + (e.clientX - drag.lx) / Math.max(1, e.timeStamp - drag.lt) * 0.4
      drag.lx = e.clientX
      drag.lt = e.timeStamp
      x = nx
      set()
    })
    const end = e => {
      if (!drag || e.pointerId !== drag.id) return
      const was = drag
      drag = null
      if (!was.lock) return
      let i = near(x + v * 180)
      if (i === idx && Math.abs(v) > 0.3) i = idx + (v < 0 ? 1 : -1)
      go(i)
      if (window.__snd) window.__snd('tick')
    }
    box.addEventListener('pointerup', end)
    box.addEventListener('pointercancel', end)
    window.addEventListener('click', e => {
      if (!moved || !box.contains(e.target)) return
      moved = false
      e.preventDefault()
      e.stopImmediatePropagation()
    }, true)
    btns.forEach(b => b.addEventListener('click', () => go(idx + +b.dataset.rod)))
    addEventListener('resize', () => {
      if (!narrow.matches) return
      x = to = stops()[idx]
      set()
    })
    mark(0)
    return () => {
      if (!narrow.matches) {
        if (x) {
          x = to = 0
          track.style.setProperty('--x', '0px')
        }
        return
      }
      if (drag && drag.lock) return
      if (hint === 0) {
        const r = box.getBoundingClientRect()
        if (r.top < innerHeight * 0.5 && r.bottom > innerHeight * 0.4) hint = performance.now()
      } else if (hint > 0) {
        const k = (performance.now() - hint - 500) / 1100
        if (k >= 1) {
          hint = -1
          x = 0
        } else if (k > 0) x = -74 * Math.sin(Math.PI * k) ** 2 * (innerWidth / 375)
        set()
        return
      }
      if (!anim) return
      x += (to - x) * 0.17
      if (Math.abs(to - x) < 0.4) {
        x = to
        anim = false
      }
      set()
    }
  }

  function drawer() {
    const box = $('#n-dr'), root = document.documentElement
    if (!box) return
    const jobs = JSON.parse($('#n-jobs').textContent), x = $('.n-dr__x', box)
    let from = null, drawn = -1
    const warm = () => {
      if (window.zoeReceipt && drawn < 0) window.zoeReceipt($('.n-rec__c', box), jobs[0], 0)
      drawn = Math.max(drawn, 0)
    }
    if (window.requestIdleCallback) requestIdleCallback(warm, { timeout: 6000 })
    else setTimeout(warm, 3500)
    const close = () => {
      if (!box.classList.contains('is-on')) return
      box.classList.remove('is-on')
      box.setAttribute('aria-hidden', 'true')
      root.classList.remove('zv-lock')
      if (from) from.focus({ preventScroll: true })
      if (window.__snd) window.__snd('down')
    }
    const open = (i, el) => {
      const j = jobs[i]
      if (!j) return
      from = el
      $('#n-dr-k').innerHTML = `0${i + 1} / 06 — ${j.t}`
      $('#n-dr-h').innerHTML = j.h
      $('#n-dr-p').textContent = j.p
      $('#n-dr-head').textContent = j.head
      $('#n-dr-rows').innerHTML = j.rows.map(r => `<li${r[3] ? ' class="is-hot"' : ''}><span>${r[0]}</span><em>${r[1]}</em><b>${r[2]}</b></li>`).join('')
      $('#n-dr-total').innerHTML = j.total.map(t => `<span>${t}</span>`).join('')
      $('#n-dr-act').textContent = j.act
      $('#n-dr-b').innerHTML = j.b.map(b => `<li><b>${b[0]}</b><span>${b[1]}</span></li>`).join('')
      $('#n-dr-more').href = j.url
      $('.n-dr__box', box).scrollTop = 0
      box.classList.add('is-on')
      box.setAttribute('aria-hidden', 'false')
      root.classList.add('zv-lock')
      x.focus({ preventScroll: true })
      if (window.zoeReceipt && drawn !== i) {
        drawn = i
        requestAnimationFrame(() => requestAnimationFrame(() => window.zoeReceipt($('.n-rec__c', box), j, i)))
      }
      if (window.__snd) window.__snd('sheet')
    }
    window.addEventListener('click', e => {
      const c = e.target.closest('[data-m], [data-zv-m]')
      if (!c) return
      e.preventDefault()
      e.stopPropagation()
      open(+(c.dataset.m || c.dataset.zvM), c)
    }, true)
    x.addEventListener('click', close)
    $('.n-dr__shade', box).addEventListener('click', close)
    $('.n-dr__cta', box).addEventListener('click', close)
    addEventListener('keydown', e => {
      if (e.key === 'Escape') close()
    })
  }

  function menu() {
    const btn = $('#n-clock'), box = $('#n-day'), root = document.documentElement
    if (!btn || !box) return
    const set = on => {
      root.classList.toggle('n-menu', on)
      root.classList.toggle('zv-lock', on)
      btn.setAttribute('aria-expanded', on)
      box.setAttribute('aria-hidden', !on)
      if (window.__snd) window.__snd(on ? 'sheet' : 'down')
    }
    btn.addEventListener('click', () => set(!root.classList.contains('n-menu')))
    window.addEventListener('click', e => {
      if (root.classList.contains('n-menu') && e.target.closest('#n-day a')) set(false)
    }, true)
    addEventListener('keydown', e => {
      if (e.key === 'Escape' && root.classList.contains('n-menu')) set(false)
    })
  }

  function faq() {
    const qs = $$('.n-q')
    qs.forEach(q => $('button', q).addEventListener('click', () => {
      const open = !q.classList.contains('is-open')
      if (window.__snd) window.__snd('page')
      qs.forEach(x => {
        const yes = x === q && open
        x.classList.toggle('is-open', yes)
        $('button', x).setAttribute('aria-expanded', yes)
      })
    }))
  }

  function cursor() {
    if (!fine) return () => {}
    const c = document.createElement('div')
    c.id = 'n-cur'
    document.body.appendChild(c)
    let x = -100, y = -100, tx = x, ty = y, n = 0
    const pick = el => {
      const t = el && el.closest ? el.closest('[data-cur]') : null
      c.classList.toggle('is-big', !!t)
      if (t) c.dataset.t = t.dataset.cur
    }
    addEventListener('mousemove', e => {
      tx = e.clientX
      ty = e.clientY
      pick(e.target)
    }, { passive: true })
    return () => {
      if (++n % 8 === 0 && tx >= 0) pick(document.elementFromPoint(tx, ty))
      x += (tx - x) * 0.22
      y += (ty - y) * 0.22
      c.style.setProperty('--x', x.toFixed(1) + 'px')
      c.style.setProperty('--y', y.toFixed(1) + 'px')
    }
  }

  function words() {
    if (still) return
    const io = new IntersectionObserver(es => {
      es.forEach(e => {
        if (!e.isIntersecting) return
        e.target.classList.add('is-in')
        io.unobserve(e.target)
      })
    }, { rootMargin: '0px 0px -10% 0px' })
    $$('[data-words]').forEach(el => {
      let n = 0
      const walk = node => {
        ;[...node.childNodes].forEach(c => {
          if (c.nodeType === 1) return walk(c)
          if (c.nodeType !== 3) return
          const f = document.createDocumentFragment()
          c.textContent.split(/(\s+)/).forEach(w => {
            if (!w) return
            if (/^\s+$/.test(w)) return f.appendChild(document.createTextNode(' '))
            const o = document.createElement('span'), i = document.createElement('span')
            o.className = 'n-w'
            i.textContent = w
            i.style.setProperty('--k', n++)
            o.appendChild(i)
            f.appendChild(o)
          })
          c.replaceWith(f)
        })
      }
      walk(el)
      io.observe(el)
    })
  }

  function magnet() {
    if (!fine || still) return
    $$('[data-mag]').forEach(el => {
      let x = 0, y = 0, tx = 0, ty = 0, raf = 0
      const run = () => {
        x += (tx - x) * 0.16
        y += (ty - y) * 0.16
        el.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px)`
        raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.08 ? requestAnimationFrame(run) : 0
      }
      const kick = () => {
        if (!raf) raf = requestAnimationFrame(run)
      }
      el.addEventListener('mousemove', e => {
        const r = el.getBoundingClientRect()
        tx = (e.clientX - r.left - r.width / 2 + x) * 0.26
        ty = (e.clientY - r.top - r.height / 2 + y) * 0.38
        kick()
      })
      el.addEventListener('mouseleave', () => {
        tx = ty = 0
        kick()
      })
    })
  }

  function sound() {
    const btn = $('#n-snd'), label = $('span', btn)
    const SET = { tap: 0.5, tick: 0.28, knock: 0.4, sheet: 0.5, page: 0.42, down: 0.6, stamp: 0.9, bell: 0.45 }
    const bufs = {}, skip = {}
    let ctx = null, out = null, on = false, small = 0, played = 0
    const load = n => fetch(`/next/s/${n}.mp3`)
      .then(r => r.arrayBuffer())
      .then(b => new Promise((ok, no) => ctx.decodeAudioData(b, ok, no)))
      .then(b => {
        const d = b.getChannelData(0)
        let i = 0
        while (i < d.length && Math.abs(d[i]) < 0.004) i++
        bufs[n] = b
        skip[n] = Math.max(0, i / b.sampleRate - 0.002)
      })
      .catch(() => {})
    const play = (n, k = 1) => {
      const b = bufs[n]
      if (!b) return
      const t = ctx.currentTime
      if (n === 'tick' || n === 'knock') {
        if (t - small < 0.06) return
        small = t
      }
      played = performance.now()
      const src = ctx.createBufferSource(), g = ctx.createGain()
      src.buffer = b
      src.playbackRate.value = 0.96 + Math.random() * 0.08
      g.gain.value = SET[n] * k * (0.85 + Math.random() * 0.15)
      src.connect(g).connect(out)
      src.start(0, skip[n])
    }
    window.__snd = (n, k) => {
      if (on && ctx && SET[n]) play(n, k)
    }
    btn.addEventListener('click', () => {
      on = !on
      btn.setAttribute('aria-pressed', on)
      label.textContent = on ? 'Sound on' : 'Sound off'
      if (!on) return out.gain.setTargetAtTime(0, ctx.currentTime, 0.05)
      played = performance.now()
      if (ctx) {
        ctx.resume()
        out.gain.setTargetAtTime(0.8, ctx.currentTime, 0.05)
        return play('bell', 0.7)
      }
      ctx = new (window.AudioContext || window.webkitAudioContext)()
      out = ctx.createGain()
      out.gain.value = 0.8
      out.connect(ctx.destination)
      Promise.all(Object.keys(SET).map(load)).then(() => on && play('bell', 0.7))
    })
    addEventListener('click', e => {
      if (on && ctx && performance.now() - played > 90 && e.target.closest('a, button')) play('tap')
    })
    document.addEventListener('visibilitychange', () => {
      if (!ctx) return
      if (document.hidden) ctx.suspend()
      else if (on) ctx.resume()
    })
  }

  function intro() {
    const box = $('#n-load'), m = $('#n-load-m')
    if (!box) return
    if (still) return box.remove()
    let v = 55
    const id = setInterval(() => {
      m.textContent = ++v
      if (v < 58) return
      clearInterval(id)
      setTimeout(() => box.classList.add('is-out'), 260)
      setTimeout(() => box.remove(), 1700)
    }, 330)
  }

  function smooth() {
    if (!window.Lenis || still || !fine) return
    const l = new Lenis({ lerp: 0.11, wheelMultiplier: 0.95 })
    const root = document.documentElement
    $$('.zv-book__box').forEach(e => e.setAttribute('data-lenis-prevent', ''))
    new MutationObserver(() => {
      if (root.classList.contains('zv-lock')) l.stop()
      else l.start()
    }).observe(root, { attributes: true, attributeFilter: ['class'] })
    const tick = t => {
      l.raf(t)
      requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }

  function init() {
    smooth()
    intro()
    films()
    const drift = live()
    desks()
    const slide = rod()
    drawer()
    menu()
    faq()
    words()
    magnet()
    sound()
    const jobs = [pins(), clock(), grid(), approve(), cursor(), slide, drift]
    const loop = () => {
      jobs.forEach(f => f())
      requestAnimationFrame(loop)
    }
    requestAnimationFrame(loop)
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init)
  else init()
})()
