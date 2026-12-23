(() => {
  const $ = (s, r = document) => r.querySelector(s)
  const $$ = (s, r = document) => [...r.querySelectorAll(s)]
  const clamp = v => Math.min(1, Math.max(0, v))
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches

  function reveal() {
    const io = new IntersectionObserver(es => {
      es.forEach(e => {
        if (!e.isIntersecting) return
        e.target.classList.add('zv-on')
        io.unobserve(e.target)
      })
    }, { rootMargin: '0px 0px -16% 0px' })
    $$('[data-zv]').forEach(el => io.observe(el))
  }

  function scrub() {
    const els = $$('[data-scrub]').map(el => ({ el, s: +el.dataset.s, l: +el.dataset.l, v: 0 }))
    if (!els.length) return
    const frame = () => {
      const vh = innerHeight
      els.forEach(o => {
        const r = o.el.getBoundingClientRect()
        if (r.bottom < -vh || r.top > vh * 2) return
        const t = still ? 1 : clamp((vh * o.s - r.top) / (vh * o.l))
        o.v += (t - o.v) * 0.14
        if (Math.abs(t - o.v) < 0.001) o.v = t
        o.el.style.setProperty('--d', o.v.toFixed(4))
      })
      requestAnimationFrame(frame)
    }
    requestAnimationFrame(frame)
  }

  function book() {
    const box = $('#book'), root = document.documentElement, form = $('form', box)
    let last = null
    const close = () => {
      box.classList.remove('is-on')
      box.setAttribute('aria-hidden', 'true')
      root.classList.remove('zv-lock')
      if (last) last.focus({ preventScroll: true })
    }
    document.addEventListener('click', e => {
      if (!e.target.closest('a[href$="#contact"]')) return
      e.preventDefault()
      e.stopPropagation()
      last = document.activeElement
      box.classList.add('is-on')
      box.setAttribute('aria-hidden', 'false')
      root.classList.add('zv-lock')
      if (matchMedia('(pointer: fine)').matches) setTimeout(() => $('input', form).focus({ preventScroll: true }), 350)
    }, true)
    $('.b-shade', box).addEventListener('click', close)
    $('.b-x', box).addEventListener('click', close)
    document.addEventListener('keydown', e => {
      if (!box.classList.contains('is-on')) return
      if (e.key === 'Escape') return close()
      if (e.key !== 'Tab') return
      const on = $$('button, input:not(.b-hp), textarea', box).filter(x => !x.disabled), a = on[0], z = on[on.length - 1], now = document.activeElement
      if (!box.contains(now) || (e.shiftKey ? now === a : now === z)) {
        e.preventDefault()
        ;(e.shiftKey ? z : a).focus()
      }
    })
    ;['wheel', 'touchmove'].forEach(t => box.addEventListener(t, e => e.stopPropagation(), { passive: true }))
    const done = mail => {
      form.classList.add('is-sent')
      form.innerHTML = '<div class="b-ok"><b>Request sent.</b><p>Thank you. We will reply to <span></span>.</p><button class="b-send" type="button">Close<span aria-hidden="true">→</span></button></div>'
      $('p span', form).textContent = mail
      $('button', form).addEventListener('click', close)
      $('button', form).focus({ preventScroll: true })
    }
    form.addEventListener('submit', e => {
      e.preventDefault()
      const send = $('.b-send', form)
      if (send.disabled) return
      const d = new FormData(form), map = JSON.parse(form.dataset.map), q = new URLSearchParams()
      if (d.get('website')) return done(d.get('email'))
      send.disabled = true
      Object.keys(map).forEach(k => q.append(map[k], k === 'page' ? location.pathname + ' · ' + root.lang : d.get(k) || ''))
      fetch(form.dataset.action, { method: 'POST', mode: 'no-cors', body: q }).then(() => done(d.get('email'))).catch(() => {
        send.disabled = false
        form.classList.add('is-fail')
      })
    })
  }

  let gliding = 0
  function glide(to) {
    if (still) return scrollTo(0, to)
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
      const t = a && $(a.dataset.zvTo)
      if (!t) return
      e.preventDefault()
      e.stopPropagation()
      glide(t.getBoundingClientRect().top + scrollY + (+a.dataset.zvOff || 0) * innerHeight)
    }, true)
  }

  function init() {
    reveal()
    scrub()
    book()
    anchors()
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init)
  else init()
})()
