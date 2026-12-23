(() => {
  const $ = (s, r = document) => r.querySelector(s)
  const $$ = (s, r = document) => [...r.querySelectorAll(s)]
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
  const mobile = () => innerWidth < 768
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches

  function reveal() {
    const io = new IntersectionObserver(es => {
      es.forEach(e => {
        if (!e.isIntersecting) return
        e.target.classList.add('zv-on')
        io.unobserve(e.target)
        $$('[data-count]', e.target).forEach(count)
      })
    }, { rootMargin: '0px 0px -16% 0px' })
    $$('[data-zv]').forEach(el => io.observe(el))
  }

  function count(el) {
    const to = +el.dataset.count, pad = el.dataset.pad | 0
    const node = el.firstChild
    const t0 = performance.now(), dur = 1400
    const tick = now => {
      const k = clamp((now - t0) / dur)
      const v = Math.round(to * (1 - (1 - k) ** 4))
      node.nodeValue = String(v).padStart(pad, '0')
      if (k < 1) requestAnimationFrame(tick)
    }
    if (still) node.nodeValue = String(to).padStart(pad, '0')
    else requestAnimationFrame(tick)
  }

  function motion() {
    const scrubs = $$('[data-scrub]').map(el => ({ el, s: +el.dataset.s || 0.86, l: +el.dataset.l || 0.34, v: 0 }))
    const pars = $$('[data-par]').map(el => ({ el, k: +el.dataset.par, v: 0 }))
    const rows = $$('.zv-band__row').map((el, i) => ({ el, dir: i % 2 ? 1 : -1, v: 0 }))
    const mani = $('.zv-mani')
    const words = mani ? $$('.w', mani) : []
    let lit = -1

    const frame = () => {
      const vh = innerHeight, m = mobile()
      scrubs.forEach(o => {
        const r = o.el.getBoundingClientRect()
        if (r.bottom < -vh || r.top > vh * 2) return
        const t = still ? 1 : clamp((vh * o.s - r.top) / (vh * o.l))
        o.v += (t - o.v) * 0.14
        if (Math.abs(t - o.v) < 0.001) o.v = t
        o.el.style.setProperty('--d', o.v.toFixed(4))
      })
      pars.forEach(o => {
        if (m || still) return o.el.style.setProperty('--py', '0px')
        const r = o.el.getBoundingClientRect()
        if (r.bottom < -vh || r.top > vh * 2) return
        const t = (r.top + r.height / 2 - vh / 2) * o.k
        o.v += (t - o.v) * 0.12
        o.el.style.setProperty('--py', o.v.toFixed(1) + 'px')
      })
      rows.forEach(o => {
        const r = o.el.parentNode.getBoundingClientRect()
        if (r.bottom < -vh || r.top > vh * 2) return
        const p = (vh - r.top) / (vh + r.height)
        const span = o.el.scrollWidth - innerWidth
        const t = o.dir < 0 ? -span * clamp(p) * 0.6 : -span * (1 - clamp(p) * 0.6)
        o.v += (t - o.v) * 0.12
        o.el.style.setProperty('--tx', o.v.toFixed(1) + 'px')
      })
      if (mani) {
        const r = mani.getBoundingClientRect()
        const p = still ? 1 : clamp((vh * 0.8 - r.top) / (r.height + vh * 0.15))
        const n = Math.round(p * words.length)
        if (n !== lit) {
          words.forEach((w, i) => w.classList.toggle('is-lit', i < n))
          lit = n
        }
      }
      requestAnimationFrame(frame)
    }
    requestAnimationFrame(frame)
  }

  function fan() {
    const cards = $$('.zv-deal')
    const up = c => cards.forEach(x => x.classList.toggle('is-up', x === c))
    cards.forEach(c => {
      c.addEventListener('mouseenter', () => up(c))
      c.addEventListener('focus', () => up(c))
      c.addEventListener('click', () => up(c))
    })
    const host = $('.zv-fan')
    if (host) host.addEventListener('mouseleave', () => up(null))
  }

  function cursor() {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return
    const c = document.createElement('div')
    c.id = 'zv-cur'
    c.textContent = 'Open'
    document.body.appendChild(c)
    let x = -200, y = -200, tx = x, ty = y
    addEventListener('mousemove', e => {
      tx = e.clientX
      ty = e.clientY
      c.classList.toggle('is-on', !!e.target.closest('.zm-card'))
    }, { passive: true })
    const loop = () => {
      x += (tx - x) * 0.2
      y += (ty - y) * 0.2
      c.style.setProperty('--x', x.toFixed(1) + 'px')
      c.style.setProperty('--y', y.toFixed(1) + 'px')
      requestAnimationFrame(loop)
    }
    loop()
  }

  function modules() {
    document.addEventListener('click', e => {
      const c = e.target.closest('[data-m], [data-zv-m]')
      if (!c) return
      e.preventDefault()
      e.stopPropagation()
      const card = $(`.zm-card[data-i="${c.dataset.m || c.dataset.zvM}"]`)
      if (card) card.click()
    }, true)
  }

  function faq() {
    $$('.zv-q').forEach(q => {
      const b = $('button', q)
      b.addEventListener('click', () => {
        const open = !q.classList.contains('is-open')
        $$('.zv-q.is-open').forEach(x => {
          x.classList.remove('is-open')
          $('button', x).setAttribute('aria-expanded', 'false')
        })
        q.classList.toggle('is-open', open)
        b.setAttribute('aria-expanded', open)
      })
    })
  }

  function book() {
    const box = $('#zv-book')
    if (!box) return
    const form = $('form', box)
    let last = null
    const close = () => {
      box.classList.remove('is-on')
      box.setAttribute('aria-hidden', 'true')
      document.documentElement.classList.remove('zv-lock')
      if (last) last.focus({ preventScroll: true })
    }
    const open = () => {
      last = document.activeElement
      box.classList.add('is-on')
      box.setAttribute('aria-hidden', 'false')
      document.documentElement.classList.add('zv-lock')
      setTimeout(() => $('input', form).focus({ preventScroll: true }), 350)
    }
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href$="#contact"], [data-zv-book]')
      if (!a) return
      e.preventDefault()
      e.stopPropagation()
      open()
    }, true)
    $('.zv-book__shade', box).addEventListener('click', close)
    $('.zv-book__x', box).addEventListener('click', close)
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && box.classList.contains('is-on')) close()
    })
    ;['wheel', 'touchmove'].forEach(t => box.addEventListener(t, e => e.stopPropagation(), { passive: true }))
    const done = mail => {
      const t = JSON.parse(form.dataset.ok || '["Request sent.","Thank you. We will reply to","Close"]')
      form.classList.add('is-sent')
      form.innerHTML = `<div class="zv-ok"><b>${t[0]}</b><p>${t[1]} <span></span>.</p><button class="zv-send" type="button">${t[2]}</button></div>`
      $('span', form).textContent = mail
      $('button', form).addEventListener('click', close)
      $('button', form).focus({ preventScroll: true })
    }
    let busy = false
    form.addEventListener('submit', e => {
      e.preventDefault()
      if (busy) return
      const d = new FormData(form)
      if (!form.dataset.action) return
      const map = JSON.parse(form.dataset.map || '{}')
      if (d.get('website')) return done(d.get('email'))
      busy = true
      const send = $('.zv-send', form)
      send.disabled = true
      const q = new URLSearchParams()
      Object.keys(map).forEach(k => q.append(map[k], k === 'page' ? location.pathname + ' · ' + document.documentElement.lang : d.get(k) || ''))
      fetch(form.dataset.action, { method: 'POST', mode: 'no-cors', body: q }).then(() => done(d.get('email'))).catch(() => {
        busy = false
        send.disabled = false
        form.classList.add('is-fail')
      })
    })
  }

  let gliding = 0
  function glide(to) {
    const from = scrollY, dist = to - from
    const dur = Math.min(2200, 700 + Math.abs(dist) * 0.12)
    const id = ++gliding
    const t0 = performance.now()
    const ease = x => x < 0.5 ? 16 * x ** 5 : 1 - (-2 * x + 2) ** 5 / 2
    const step = now => {
      if (id !== gliding) return
      const k = Math.min(1, (now - t0) / dur)
      scrollTo(0, from + dist * ease(k))
      if (k < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
    ;['wheel', 'touchstart'].forEach(t => addEventListener(t, () => { gliding++ }, { once: true, passive: true }))
  }

  function anchors() {
    document.addEventListener('click', e => {
      const a = e.target.closest('a[data-zv-to]')
      if (!a) return
      const t = $(a.dataset.zvTo)
      if (!t) return
      e.preventDefault()
      e.stopPropagation()
      const y = t.getBoundingClientRect().top + scrollY + (+a.dataset.zvOff || 0) * innerHeight
      const menu = $('#site-header-mobile-menu-button[aria-expanded="true"]')
      if (menu) menu.click()
      glide(y)
    }, true)
  }

  function init() {
    reveal()
    motion()
    fan()
    cursor()
    modules()
    faq()
    book()
    anchors()
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init)
  else init()
})()
