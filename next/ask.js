(() => {
  const roots = [...document.querySelectorAll('.a-ask')], still = matchMedia('(prefers-reduced-motion: reduce)').matches
  const src = document.querySelector('[data-sample-src]')
  if (!src || !window.zoeBrain) return
  let brain = null
  const ready = () => brain || (brain = fetch(src.dataset.sampleSrc).then(r => r.json()).then(window.zoeBrain))
  const tell = (name, kind) => document.dispatchEvent(new CustomEvent('zoe:' + name, { detail: kind }))
  const save = a => {
    const url = URL.createObjectURL(window.zoeXlsx(a.sheets())), l = document.createElement('a')
    l.href = url
    l.download = a.file
    l.click()
    setTimeout(() => URL.revokeObjectURL(url), 20000)
    tell('file', a.file)
  }
  const plain = r => [r.head, ...(r.bars || []).map(b => `${b.l}: ${b.v}`), ...r.rows.map(x => [x[0], x[1], x[2]].filter(Boolean).join(', ')), ...r.total].join('. ')

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-get]')
    if (!b || b.disabled) return
    ready().then(z => save(b.dataset.get === 'move' ? z.moveFile() : b.dataset.get === 'sample' ? { file: 'sample_chain.xlsx', sheets: z.dataSheets } : z.kinds[b.dataset.get]({})))
  })

  roots.forEach((root, seed) => {
    const $ = s => root.querySelector(s)
    const form = $('form'), input = $('input'), say = $('.a-say__h'), note = $('.a-say__p'), you = $('.a-say__q'), next = $('.a-next'), get = $('.a-get'), roll = $('.a-roll'), canvas = $('canvas'), text = $('.a-text'), slot = $('.a-slot')
    let now = null, busy = 0, n = seed, seen = false, wait = null
    const words = html => {
      say.innerHTML = html
      if (still) return
      let k = 0
      const cut = node => [...node.childNodes].forEach(c => {
        if (c.nodeType === 1) return cut(c)
        const f = document.createDocumentFragment()
        c.textContent.split(/(\s+)/).forEach(w => {
          if (!w.trim()) return f.append(w)
          const o = document.createElement('span'), i = document.createElement('span')
          o.className = 'a-w'
          i.textContent = w
          i.style.setProperty('--k', k++)
          o.append(i)
          f.append(o)
        })
        c.replaceWith(f)
      })
      cut(say)
    }
    const print = (a, quiet) => {
      if (quiet && !seen) {
        wait = a
        return
      }
      const id = ++busy
      const feed = () => {
        if (id !== busy) return
        const lines = window.zoeReceipt(canvas, a.rec, ++n)
        text.textContent = plain(a.rec)
        root.classList.add('is-on')
        if (still) return
        slot.classList.add('is-busy')
        const go = roll.animate([{ transform: 'translateY(101%)' }, { transform: 'none' }], { duration: 420 + lines * 52, easing: `steps(${Math.max(12, lines)}, end)`, fill: 'backwards' })
        go.onfinish = () => id === busy && slot.classList.remove('is-busy')
      }
      if (still || !root.classList.contains('is-on')) return feed()
      roll.getAnimations().forEach(x => x.cancel())
      roll.animate([{ transform: 'none', opacity: 1 }, { transform: 'translate(4%, -7%) rotate(3deg)', opacity: 1, offset: 0.35, easing: 'cubic-bezier(.5,0,.9,.4)' }, { transform: 'translate(30%, -26%) rotate(13deg)', opacity: 0 }], { duration: 460 }).onfinish = feed
    }
    const ask = (q, quiet) => ready().then(z => {
      const a = z.answer(q)
      now = a
      const d = new Date(), t = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0')
      you.textContent = quiet ? q : `${t} · ${q}`
      words(a.say)
      note.textContent = a.note
      get.hidden = !a.file
      get.querySelector('b').textContent = a.file || ''
      next.innerHTML = ''
      a.next.forEach(x => {
        const b = document.createElement('button')
        b.type = 'button'
        b.dataset.q = x
        b.textContent = x
        next.append(b)
      })
      root.querySelectorAll('.a-try button').forEach(b => b.setAttribute('aria-pressed', b.dataset.q === q))
      wait = null
      print(a, quiet)
      if (!quiet) tell('ask', a.kind)
    }).catch(() => {
      say.textContent = 'The sample did not load.'
      note.textContent = 'Check your connection and ask again.'
    })
    form.addEventListener('submit', e => {
      e.preventDefault()
      e.stopPropagation()
      const q = input.value.trim()
      if (!q) return input.focus()
      ask(q)
      input.value = ''
      input.placeholder = 'Ask something else'
      if (matchMedia('(pointer: coarse)').matches) input.blur()
    })
    root.addEventListener('click', e => {
      const b = e.target.closest('[data-q]')
      if (b) {
        ask(b.dataset.q)
      }
      if ((e.target.closest('.a-get') || e.target === canvas) && now && now.file) save(now)
    })
    new IntersectionObserver((es, io) => {
      if (!es[0].isIntersecting) return
      io.disconnect()
      ready()
    }, { rootMargin: '120% 0px' }).observe(root)
    new IntersectionObserver((es, io) => {
      if (!es[0].isIntersecting) return
      io.disconnect()
      if (!now) ask(root.dataset.first, true)
    }, { rootMargin: '0px 0px -12% 0px' }).observe($('.a-say'))
    new IntersectionObserver(es => {
      seen = es[es.length - 1].isIntersecting
      if (!seen || !wait) return
      const a = wait
      wait = null
      print(a)
    }, { rootMargin: '0px 0px -8% 0px' }).observe($('.a-paper'))
  })
})()
