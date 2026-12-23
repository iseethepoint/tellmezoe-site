(() => {
  const me = document.currentScript
  const id = me && me.dataset.ga
  const local = /^(localhost|127\.|\[::1\])/.test(location.hostname) || /\.(localhost|test)$/.test(location.hostname)
  const KEY = 'zoe-consent'
  const read = () => {
    try {
      return localStorage.getItem(KEY)
    } catch (e) {
      return null
    }
  }
  const write = v => {
    try {
      v ? localStorage.setItem(KEY, v) : localStorage.removeItem(KEY)
    } catch (e) {}
  }
  window.dataLayer = window.dataLayer || []
  function gtag() {
    dataLayer.push(arguments)
  }
  window.gtag = gtag
  let loaded = false
  const load = () => {
    if (loaded || !id || local) return
    loaded = true
    gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' })
    gtag('js', new Date())
    gtag('config', id)
    const s = document.createElement('script')
    s.async = true
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id)
    document.head.appendChild(s)
  }
  const track = (name, params) => {
    if (loaded) gtag('event', name, params || {})
  }
  document.addEventListener('submit', e => {
    if (e.target.closest('#book')) track('generate_lead', { form: 'demo' })
  }, true)
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href$="#contact"]')
    if (a) track('demo_open', { place: (a.closest('section, header, footer, aside') || {}).id || 'page' })
    const m = e.target.closest('[data-m], [data-zv-m]')
    if (m) track('job_open', { job: m.dataset.m || m.dataset.zvM })
    const r = e.target.closest('[data-consent-reset]')
    if (r) {
      write(null)
      location.reload()
    }
  }, true)
  document.addEventListener('zoe:ask', e => track('sample_question', { kind: e.detail }))
  document.addEventListener('zoe:file', e => track('sample_file', { file: e.detail }))
  const ask = () => {
    const t = ['May we switch on analytics?', 'Allow', 'Decline', 'Details', '/privacy-policy/']
    const css = document.createElement('style')
    css.textContent = '#z-ok{position:fixed;right:16px;bottom:16px;z-index:2000;display:flex;align-items:center;gap:16px;padding:10px 10px 10px 18px;border-radius:40px;background:#0c0c0b;color:#f1ece1;font:300 13px/1.3 Suisse,Helvetica Neue,Arial,sans-serif;letter-spacing:-.01em;box-shadow:0 12px 40px rgba(0,0,0,.35)}#z-ok p{margin:0}#z-ok a{border-bottom:1px solid rgba(241,236,225,.5);color:inherit}#z-ok div{display:flex;flex-shrink:0;gap:6px}#z-ok button{padding:8px 14px;border:1px solid rgba(241,236,225,.4);border-radius:30px;background:none;font:500 13px/1 Suisse,Helvetica Neue,Arial,sans-serif;color:inherit;cursor:pointer}#z-ok button:hover{background:#f1ece1;color:#0c0c0b}html.zv-lock #z-ok,html.n-menu #z-ok{display:none}@media(max-width:767px){#z-ok{left:10px;right:10px;bottom:10px;justify-content:space-between;gap:10px;padding:8px 8px 8px 16px;border-radius:14px}#z-ok button{padding:8px 12px}}html.z-ask #n-foot,html.z-ask .p-foot{padding-bottom:84px}'
    const box = document.createElement('div')
    box.id = 'z-ok'
    box.setAttribute('role', 'dialog')
    box.setAttribute('aria-label', 'Analytics')
    box.innerHTML = `<p>${t[0]} <a href="${t[4]}">${t[3]}</a></p><div><button type="button" data-v="yes">${t[1]}</button><button type="button" data-v="no">${t[2]}</button></div>`
    document.documentElement.classList.add('z-ask')
    box.addEventListener('click', e => {
      const b = e.target.closest('button')
      if (!b) return
      write(b.dataset.v)
      box.remove()
      css.remove()
      document.documentElement.classList.remove('z-ask')
      if (b.dataset.v === 'yes') load()
    })
    document.head.appendChild(css)
    document.body.appendChild(box)
  }
  const start = () => {
    if (!id || local) return
    const v = read()
    if (v === 'yes') load()
    else if (v !== 'no') {
      const wait = () => {
        if (scrollY < innerHeight * 0.4) return
        removeEventListener('scroll', wait)
        ask()
      }
      addEventListener('scroll', wait, { passive: true })
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start)
  else start()
})()
