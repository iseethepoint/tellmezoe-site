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
    if (e.target.closest('#zv-book')) track('generate_lead', { form: 'demo' })
  }, true)
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href$="#contact"], [data-zv-book]')
    if (a) track('demo_open', { place: (a.closest('section, header, footer, aside') || {}).id || 'page' })
    const m = e.target.closest('[data-m], [data-zv-m]')
    if (m) track('job_open', { job: m.dataset.m || m.dataset.zvM })
    const r = e.target.closest('[data-consent-reset]')
    if (r) {
      write(null)
      location.reload()
    }
  }, true)
  const ask = () => {
    const t = ['May we switch on analytics?', 'Allow', 'Decline', 'Details', '/privacy-policy/', 'It shows us which pages are read. No advertising, and nothing is sold or shared for ads.']
    const css = document.createElement('style')
    css.textContent = '#z-ok{position:fixed;right:16px;bottom:16px;z-index:2000;max-width:340px;padding:18px 20px;border-radius:10px;background:#0c0c0b;color:#f1ece1;font:300 14px/1.4 Suisse,Helvetica Neue,Arial,sans-serif;letter-spacing:-.01em;box-shadow:0 16px 50px rgba(0,0,0,.35)}#z-ok p{margin:0 0 14px}#z-ok a{border-bottom:1px solid rgba(241,236,225,.5);color:inherit}#z-ok div{display:flex;gap:8px}#z-ok button{padding:9px 16px;border:1px solid rgba(241,236,225,.4);border-radius:30px;background:none;font:500 13px/1 Suisse,Helvetica Neue,Arial,sans-serif;color:inherit;cursor:pointer}#z-ok button[data-v=yes]{border-color:#e8401f;background:#e8401f;color:#fff}@media(max-width:480px){#z-ok{left:10px;right:10px;bottom:10px;max-width:none}}html.zv-lock #z-ok,html.n-menu #z-ok{display:none}@media(max-width:767px){#z-ok{left:10px;right:10px;bottom:10px;max-width:none;padding:12px 14px;display:flex;align-items:center;gap:12px;font-size:13px}#z-ok p{flex:1;margin:0}#z-ok p span{display:none}#z-ok div{display:flex;flex-shrink:0;gap:6px}#z-ok button{padding:8px 12px}}'
    const box = document.createElement('div')
    box.id = 'z-ok'
    box.setAttribute('role', 'dialog')
    box.setAttribute('aria-label', 'Analytics')
    box.innerHTML = `<p>${t[0]}<span> ${t[5]}</span> <a href="${t[4]}">${t[3]}</a></p><div><button type="button" data-v="yes">${t[1]}</button><button type="button" data-v="no">${t[2]}</button></div>`
    box.addEventListener('click', e => {
      const b = e.target.closest('button')
      if (!b) return
      write(b.dataset.v)
      box.remove()
      css.remove()
      if (b.dataset.v === 'yes') load()
    })
    document.head.appendChild(css)
    document.body.appendChild(box)
  }
  const start = () => {
    if (!id || local) return
    const v = read()
    if (v === 'yes') load()
    else if (v !== 'no') ask()
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start)
  else start()
})()
