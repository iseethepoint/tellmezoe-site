(() => {
  const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  const FULL = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
  const WORDS = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve']
  const up = x => Math.ceil(x - 1e-9)
  const sum = a => a.reduce((x, y) => x + y, 0)
  const n0 = x => Math.round(x).toLocaleString('en-US')
  const eur = x => (x < 0 ? '−' : '') + '€' + n0(Math.abs(x))
  const big = x => (Math.abs(x) < 10000 ? eur(x) : (x < 0 ? '−' : '') + '€' + (Math.abs(x) / 1000).toFixed(1) + 'k')
  const pct = x => (x < 0 ? '−' : '') + Math.abs(Math.round(x * 100)) + '%'
  const sign = x => (Math.round(x * 100) > 0 ? '+' : '') + pct(x)
  const word = n => WORDS[n - 1] || String(n)
  const cap = s => s[0].toUpperCase() + s.slice(1)
  const many = p => (p.id === 'jeans' || p.id === 'trousers' ? p.name : p.name.endsWith('dress') ? p.name + 'es' : p.name === 'Leather belt' || !p.name.endsWith('f') ? p.name + 's' : 'Silk scarves')
  const few = p => (p.id === 'boot' ? many(p) : many(p).toLowerCase())
  const one = p => (p.id === 'boot' ? p.name : p.name.toLowerCase())
  const span = zs => (zs[0] === 'One size' ? '' : zs.length === 1 ? zs[0] : `${zs[0]}–${zs[zs.length - 1]}`)

  const NAMES = [['denim', /denim jackets?/], ['jeans', /jeans?|denim/], ['linen', /linen|shirts?\b(?!.*t-shirt)/], ['trench', /trench/], ['jacket', /leather jackets?/], ['leather', /leather sneakers?/], ['coat', /wool|coats?/],
    ['cashmere', /cashmere/], ['boot', /chelsea|boots?/], ['dress', /dress(es)?/], ['merino', /merino|knit\w*|jumpers?|sweaters?/], ['white', /sneakers?|trainers?|shoes?/], ['tee', /\btees?\b|t-?shirts?/],
    ['belt', /belts?/], ['scarf', /scar(f|ves)|silk/], ['trousers', /trousers?|pants/], ['jacket', /jackets?/]]
  const INTENTS = [
    ['refunds', /refund|return|receipt|fraud|suspic|cashier|theft|stolen|\btills?\b|write.?off/],
    ['promo', /promo|discount|mark.?down|campaign|\boffers?\b|repric|\bsale\b/],
    ['moves', /\bmov(e|es|ing)\b|transfer|rebalanc|\bsend\b(?! me)|\bship\b|receive|redistribut|reallocat|allocat/],
    ['through', /sell.?thr(ough|u)/],
    ['out', /\b(run(s|ning)?|ran)\b.*\b(out|short|low)\b|(sold|sells?|selling|stock).?out|weeks? (of|left)|\bcover\b|shortage|broken|missing size|reorder|replenish/],
    ['slow', /slow|stuck|dead stock|excess|overstock|not sell|isn.?t selling|(does|do)n.?t sell|too much|sitting|surplus|aging|ageing/],
    ['margin', /margin|profit|below cost|cheap|loss|losing money/],
    ['brief', /\boff\b|wrong|attention|morning|problem|urgent|finding|summary|summar|brief|overview|should i know|worry|priorit|news/],
    ['best', /\bbest|\btop\b|\bmost\b|winner|leader|popular/],
    ['worst', /worst|least|bottom|weakest/],
    ['plan', /plan|target|behind|ahead|budget|perform|\bwhy\b|how (is|are|did|do)|doing|sales|revenue|turnover|\bsold\b|week/],
    ['report', /report|file|excel|spreadsheet|export|xlsx|csv|table/]]

  function make(D) {
    const P = {}
    D.products.forEach(p => { P[p.id] = p })
    const all = D.stores.map((_, i) => i + 1)
    const days = (p, z, s) => p.d[p.sizes[z] + '|' + s] || 28
    const rate = (p, z, s) => p.m[z][s - 1] / days(p, z, s) * 7
    const net = (p, s) => p.low[s] || p.price * (p.id === D.promo.id ? 1 - (s === D.promo.control ? 0.2 : 0.3) : 1)
    const units = (p, s) => sum(p.w.map(r => (s ? r[s - 1] : sum(r))))
    const held = (p, s) => sum(p.k.map(r => (s ? r[s - 1] : sum(r))))
    const pace = (p, s) => sum(p.sizes.map((_, z) => (s ? rate(p, z, s) : sum(all.map(x => rate(p, z, x))))))
    const money = (p, s) => (s ? units(p, s) * net(p, s) : sum(all.map(x => units(p, x) * net(p, x))))
    const earned = (p, s) => (s ? units(p, s) * (net(p, s) - p.cost) : sum(all.map(x => units(p, x) * (net(p, x) - p.cost))))
    const took = s => sum(D.stores[s - 1].days), plan = s => D.stores[s - 1].plan, gap = s => took(s) / plan(s) - 1

    const moves = (() => {
      const lines = {}, thin = []
      D.products.forEach(p => p.sizes.forEach((z, zi) => {
        const give = all.map(s => ({ s, n: p.k[zi][s - 1] - up(rate(p, zi, s) * 6) })).filter(g => g.n > 0)
        all.filter(s => !p.k[zi][s - 1] && rate(p, zi, s) > 0).forEach(to => {
          const from = give.filter(g => g.s !== to).sort((a, b) => b.n - a.n)[0]
          if (!from) return
          const n = Math.min(from.n, up(rate(p, zi, to) * 2)), key = `${p.id}|${from.s}|${to}`
          const l = lines[key] || (lines[key] = { p, from: from.s, to, sizes: [], n: 0, unit: net(p, to) - p.cost })
          l.sizes.push({ z, n, sells: rate(p, zi, to), has: p.k[zi][from.s - 1], slow: rate(p, zi, from.s) })
          l.n += n
          from.n -= n
        })
      }))
      const done = Object.values(lines).filter(l => {
        l.worth = l.n * l.unit
        if (l.worth > D.trip) return true
        thin.push(l)
        return false
      }).sort((a, b) => b.worth - a.worth)
      return { done, thin, n: sum(done.map(l => l.n)), worth: sum(done.map(l => l.worth)), stores: new Set(done.flatMap(l => [l.from, l.to])).size }
    })()

    const label = l => `${l.p.name} ${span(l.sizes.map(x => x.z))}`.trim()
    const moveSheets = ls => [{ name: 'Transfers', cols: [['From', 11], ['To', 11], ['Product', 20], ['Size', 9], ['Units', 9, 'n'], ['Margin per unit', 16, 'e'], ['Margin', 12, 'e'], ['Why', 74]], sum: [4, 6],
      rows: ls.flatMap(l => l.sizes.map(x => [`Store ${l.from}`, `Store ${l.to}`, l.p.name, x.z, x.n, l.unit, x.n * l.unit,
        `Store ${l.to} has none left and sells ${x.sells.toFixed(1)} a week. Store ${l.from} holds ${x.has} and sells ${x.slow.toFixed(1)} a week.`])) }]
    const thinSheet = { name: 'Not proposed', cols: [['From', 11], ['To', 11], ['Product', 20], ['Units', 9, 'n'], ['Margin', 12, 'e'], ['Why not', 52]],
      rows: moves.thin.map(l => [`Store ${l.from}`, `Store ${l.to}`, l.p.name, l.n, l.worth, `The margin does not cover the €${D.trip} trip.`]) }

    const out = {
      moves({ s, p }) {
        const ls = moves.done.filter(l => (!s || l.from === s || l.to === s) && (!p || l.p === p))
        if (!ls.length) {
          const what = p ? few(p) : 'anything'
          return { say: `Nothing to move${s ? ` for Store ${s}` : ''}. <em>That is an answer too.</em>`, note: `No store ${p ? `that sells ${what}` : 'here'} has run out while another holds more than six weeks of ${p ? 'them' : 'the same size'}.`,
            rec: { head: `Transfers · ${s ? `store ${s}` : p.name}`, rows: [['Moves that pay', '', '0']], total: ['Checked every size', 'All 12 stores'], act: '' }, next: ['What should I move today?', 'What runs out first?'] }
        }
        const n = sum(ls.map(l => l.n)), worth = sum(ls.map(l => l.worth)), whole = !s && !p
        return {
          say: `Move ${n0(n)} units. <em>Worth ${big(worth)} in margin.</em>`,
          note: whole ? `${cap(word(ls.length))} moves between ${word(moves.stores)} stores. Each size leaves a store that holds more than six weeks of it and goes to one that has sold out. ${cap(word(moves.thin.length))} more were dropped: the margin would not cover the €${D.trip} trip.`
            : ls.map(l => `${l.n} ${few(l.p)} from Store ${l.from} to Store ${l.to}`).join('; ') + '. The receiving store has sold out, the sending one holds more than six weeks.',
          rec: { head: 'Transfers · week 11', rows: ls.map(l => [label(l), `Store ${l.from} → Store ${l.to}`, String(l.n)]), total: [`${n0(n)} units · ${whole ? moves.stores : new Set(ls.flatMap(l => [l.from, l.to])).size} stores`, `Margin ${big(worth)}`], act: 'transfers.xlsx' },
          file: 'transfers.xlsx', sheets: () => (whole ? [...moveSheets(ls), thinSheet] : moveSheets(ls)),
          next: whole ? ['Why is Store 7 behind plan?', 'What should Store 4 receive?'] : ['What should I move today?', s ? `How is Store ${s} doing?` : 'What runs out first?']
        }
      },

      plan({ s }) {
        if (!s) {
          const o = all.slice().sort((a, b) => gap(a) - gap(b)), t = sum(all.map(took)), pl = sum(all.map(plan))
          return {
            say: `Store ${o[0]} is ${pct(-gap(o[0]))} behind plan. <em>The rest are close to it.</em>`,
            note: `The chain took ${eur(t)} against a plan of ${eur(pl)}, ${sign(t / pl - 1)}. ${eur(plan(o[0]) - took(o[0]))} of the shortfall is Store ${o[0]}. Store ${o[11]} is the furthest ahead, ${sign(gap(o[11]))}.`,
            rec: { head: 'Sales against plan', bars: all.map(x => ({ l: `Store ${x}`, f: took(x) / 22000, m: plan(x) / 22000, v: sign(gap(x)), hot: gap(x) < -0.1 })), rows: [], total: [`Took ${big(t)}`, `Plan ${big(pl)}`], act: 'sales_by_store.xlsx' },
            file: 'sales_by_store.xlsx', sheets: storeSheets, next: [`Why is Store ${o[0]} behind plan?`, 'What sold best this week?']
          }
        }
        const g = gap(s), d = D.stores[s - 1].days, pl = plan(s), gone = []
        D.products.forEach(p => {
          const zs = p.sizes.filter((z, zi) => !p.k[zi][s - 1])
          if (zs.length) gone.push({ p, zs })
        })
        const cheap = D.products.filter(p => p.low[s])
        const share = [0.105, 0.105, 0.115, 0.13, 0.17, 0.215, 0.16], top = D.products.slice().sort((a, b) => money(b, s) - money(a, s))
        const bars = d.map((v, i) => ({ l: DAYS[i], f: v / (pl * 0.24), m: share[i] / 0.24, v: eur(v), hot: v < pl * share[i] * 0.86 }))
        const base = { head: `Store ${s} · week 11`, bars, total: [`Took ${eur(took(s))}`, `Plan ${eur(pl)}`], act: `store_${s}.xlsx` }
        const file = { file: `store_${s}.xlsx`, sheets: () => [{ name: `Store ${s}`, cols: [['Product', 20], ['Size', 9], ['Sold this week', 16, 'n'], ['Sold in 4 weeks', 16, 'n'], ['In stock', 11, 'n'], ['Weeks left', 12, 'd']], sum: [2, 3, 4],
          rows: D.products.flatMap(p => p.sizes.map((z, zi) => [p.name, z, p.w[zi][s - 1], p.m[zi][s - 1], p.k[zi][s - 1], +(p.k[zi][s - 1] / rate(p, zi, s)).toFixed(1)])) }] }
        if (g < -0.1) {
          const j = P.jeans, zs = ['28', '29', '30'], lost = sum(zs.map(z => rate(j, j.sizes.indexOf(z), s) / 7)) * 4 * j.price, spare = moves.done.find(l => l.p === j)
          return { say: `Store ${s} is ${pct(-g)} behind plan. <em>Jeans 28–30 ran out on ${FULL[2]}.</em>`,
            note: `They were selling ${(lost / 4 / j.price).toFixed(1)} pairs a day. Four days without them cost about ${eur(lost)} of the ${eur(pl - took(s))} gap. Store ${spare.from} has ${spare.n} pairs of the same sizes to spare.`,
            rec: { ...base, rows: [['Jeans 28–30', 'sold out Wednesday night', '0', 1], [`Same sizes, Store ${spare.from}`, 'can spare', String(spare.n)]] }, ...file, next: [`What should Store ${s} receive?`, `What sold best in Store ${s}?`] }
        }
        const tail = gone.length ? `Out of stock: ${gone.map(x => `${one(x.p)} ${span(x.zs)}`.trim()).join(', ')}.` : 'No size has run out.'
        return { say: `Store ${s} is ${Math.round(g * 100) === 0 ? 'on plan' : `${pct(Math.abs(g))} ${g > 0 ? 'ahead of' : 'behind'} plan`}. <em>${cheap.length ? 'One price there needs a look.' : g > 0.05 ? 'The best week in the chain.' : 'Nothing unusual there.'}</em>`,
          note: `It took ${eur(took(s))} against ${eur(pl)}. ${many(top[0])} and ${few(top[1])} brought in the most, ${eur(money(top[0], s))} and ${eur(money(top[1], s))}. ${cheap.length ? `${many(cheap[0])} are priced below cost. ` : ''}${tail}`,
          rec: { ...base, rows: [...cheap.map(p => [p.name, 'priced below cost', eur(p.low[s]), 1]), ...gone.map(x => [`${x.p.name} ${span(x.zs)}`.trim(), 'out of stock', '0', 1])] }, ...file, next: gone.length ? [`What should Store ${s} receive?`, 'Which stores are behind plan?'] : [`What sold best in Store ${s}?`, 'Which stores are behind plan?'] }
      },

      promo() {
        const c = D.promo.control - 1, p = P[D.promo.id], b = sum(D.promo.before) - D.promo.before[c], a = sum(D.promo.after) - D.promo.after[c]
        const deep = a / b, mild = D.promo.after[c] / D.promo.before[c], lift = deep / mild - 1, cost = a * p.price * 0.1
        return { say: `The knitwear discount is too deep. <em>${pct(0.2)} would sell the same.</em>`,
          note: `Eleven stores cut merino jumpers by 30% and sold ${pct(deep - 1)} more than before. Store ${c + 1} cut them by 20% and sold ${pct(mild - 1)} more. The extra ten points bought ${pct(lift)} in sales and gave away ${eur(cost)} in one week.`,
          rec: { head: 'Promo check · knitwear', bars: [{ l: 'At −30%', f: deep / 2, v: '+' + pct(deep - 1), hot: 1 }, { l: 'At −20%', f: mild / 2, v: '+' + pct(mild - 1) }],
            rows: [['Extra sales at −30%', '', '+' + pct(lift)], ['Margin given away', '11 stores, one week', eur(cost), 1], ['Suggested discount', '', '−20%']], total: [`${n0(a)} units at −30%`, `Keeps ${eur(cost)}`], act: 'promo_change.xlsx' },
          file: 'promo_change.xlsx', sheets: promoSheets, next: ['What sells below cost?', 'What is off this morning?'] }
      },

      refunds() {
        const bad = D.refunds.filter(r => !r[5]), here = bad.filter(r => r[0] === 7), v = sum(here.map(r => r[4]))
        return { say: `${cap(word(here.length))} refunds, one till. <em>Store 7, no receipts.</em>`,
          note: `The chain made ${D.refunds.length} refunds this week, ${bad.length} of them without a receipt. ${cap(word(here.length))} of those came from one cashier in Store 7, all after 19:30, ${eur(v)} in total. It may have a simple reason. It is worth a look.`,
          rec: { head: 'No receipt · Store 7', rows: here.map(r => [`${P[r[2]].name}${r[3] > 1 ? ` × ${r[3]}` : ''}`, `${r[6]} · cashier ${r[1]}`, eur(r[4])]), total: [`${here.length} refunds`, eur(v)], act: 'refunds_store7.xlsx' },
          file: 'refunds_store7.xlsx', sheets: refundSheets, next: ['Why is Store 7 behind plan?', 'What is off this morning?'] }
      },

      out({ s }) {
        const cover = D.products.map(p => ({ p, w: held(p, s) / pace(p, s) })).sort((a, b) => a.w - b.w), a = cover[0]
        const holes = D.products.flatMap(p => p.sizes.map((z, zi) => ({ p, z, zi }))).flatMap(x => (s ? [s] : all).filter(t => !x.p.k[x.zi][t - 1]).map(t => ({ ...x, t })))
        return { say: `${many(a.p)} run out first. <em>${s ? `${a.w.toFixed(1)} weeks left in Store ${s}.` : `${cap(word(Math.round(a.w)))} weeks left.`}</em>`,
          note: `At this week’s pace ${s ? `Store ${s}` : 'the chain'} has ${a.w.toFixed(1)} weeks of ${few(a.p)}. ${holes.length ? `${s ? 'Already gone there: ' : ''}${s ? holes.map(h => `${one(h.p)} ${span([h.z])}`.trim()).join(', ') : `${holes.length} sizes are already gone from a store that still sells them`}.` : 'No size is missing yet.'}`,
          rec: { head: `Weeks of stock${s ? ` · store ${s}` : ' left'}`, bars: cover.slice(0, 9).map((c, i) => ({ l: c.p.name, f: c.w / 9, v: c.w.toFixed(1), hot: i === 0 })), wide: 1, rows: [], total: ['At this week’s pace', s ? `Store ${s}` : 'All 12 stores'], act: 'stock_cover.xlsx' },
          file: 'stock_cover.xlsx', sheets: () => [{ name: 'Cover', cols: [['Product', 20], ['In stock', 11, 'n'], ['Sells per week', 15, 'd'], ['Weeks left', 12, 'd']], rows: cover.map(c => [c.p.name, held(c.p, s), +pace(c.p, s).toFixed(1), +c.w.toFixed(1)]) },
            { name: 'Sold out', cols: [['Store', 11], ['Product', 20], ['Size', 9], ['Sells per week', 15, 'd']], rows: holes.map(h => [`Store ${h.t}`, h.p.name, h.z, +rate(h.p, h.zi, h.t).toFixed(1)]) }],
          next: ['What should I move today?', 'What is not selling?'] }
      },

      slow({ s, p: asked }) {
        if (asked) return out.product({ p: asked })
        const cells = D.products.flatMap(p => (s ? [s] : all).map(t => ({ p, t, w: held(p, t) / pace(p, t), over: sum(p.sizes.map((z, zi) => Math.max(0, p.k[zi][t - 1] - up(rate(p, zi, t) * 6)))) }))).filter(c => c.over > 0).sort((a, b) => b.over * b.p.cost - a.over * a.p.cost).slice(0, 7)
        if (!cells.length) return { say: `Nothing is stuck${s ? ` in Store ${s}` : ''}. <em>Every size is moving.</em>`, note: 'No size there covers more than six weeks of its own sales.', rec: { head: `Slow stock · store ${s}`, rows: [['Over six weeks', '', '0']], total: ['Checked every size', `Store ${s}`], act: '' }, next: ['What is not selling?', 'What runs out first?'] }
        const n = sum(cells.map(c => c.over)), v = sum(cells.map(c => c.over * c.p.cost)), a = cells[0]
        return { say: `${n0(n)} pieces are in the wrong store. <em>${big(v)} at cost.</em>`,
          note: `This is what each store holds beyond six weeks of its own sales. ${many(a.p)} in Store ${a.t} tie up the most. Most of it has somewhere better to go.`,
          rec: { head: `Over six weeks${s ? ` · store ${s}` : ' of stock'}`, rows: cells.map((c, i) => [c.p.name, `Store ${c.t}, ${c.w.toFixed(1)} weeks`, String(c.over), i === 0 ? 1 : 0]), total: [`${n0(n)} pieces`, `${big(v)} at cost`], act: 'slow_stock.xlsx' },
          file: 'slow_stock.xlsx', sheets: () => [{ name: 'Slow stock', cols: [['Store', 11], ['Product', 20], ['Pieces over 6 weeks', 20, 'n'], ['At cost', 12, 'e'], ['Weeks of stock', 15, 'd']], sum: [2, 3], rows: cells.map(c => [`Store ${c.t}`, c.p.name, c.over, c.over * c.p.cost, +c.w.toFixed(1)]) }],
          next: ['What should I move today?', 'What runs out first?'] }
      },

      through({ p }) {
        const of = q => 1 - held(q) / q.got, o = D.products.slice().sort((a, b) => of(a) - of(b)), a = p || o[0], v = of(a)
        return { say: `${many(a)} are at ${pct(v)} sell-through. <em>${v < 0.4 ? 'Below the line of 40%.' : v > 0.6 ? 'Selling well.' : 'On its way.'}</em>`,
          note: `${n0(a.got)} received this season, ${n0(a.got - held(a))} sold, ${n0(held(a))} left. ${a.id === 'jeans' ? 'Part of the reason: sizes 28–30 are sold out in Store 7 and standing still in Store 2.' : `The chain runs from ${pct(of(o[0]))} for ${few(o[0])} to ${pct(of(o[o.length - 1]))} for ${few(o[o.length - 1])}.`}`,
          rec: { head: 'Sell-through · season', bars: o.slice(0, 9).concat(o.indexOf(a) > 8 ? [a] : []).map(q => ({ l: q.name, f: of(q), m: 0.4, v: pct(of(q)), hot: of(q) < 0.4 })), wide: 1, rows: [], total: ['Mark is at 40%', `${o.filter(q => of(q) < 0.4).length} below it`], act: 'sell_through.xlsx' },
          file: 'sell_through.xlsx', sheets: () => [{ name: 'Sell-through', cols: [['Product', 20], ['Received', 11, 'n'], ['Sold', 11, 'n'], ['In stock', 11, 'n'], ['Sell-through', 13, 'p']], sum: [1, 2, 3], rows: o.map(q => [q.name, q.got, q.got - held(q), held(q), +of(q).toFixed(4)]) }],
          next: ['What should I move today?', `Where are the ${few(a)}?`] }
      },

      margin({ s, p }) {
        const low = D.products.flatMap(q => Object.keys(q.low).map(s => ({ q, s: +s, v: q.low[s] }))), c = low[0], rows = D.products.slice().sort((a, b) => earned(b) - earned(a))
        const total = f => sum(rows.map(q => f(q, s))), files = { file: 'margin.xlsx', sheets: marginSheets }
        if (p && (p !== c.q || s)) {
          const o = all.slice().sort((a, b) => earned(p, b) - earned(p, a)), here = s || 0
          return { say: `${many(p)} keep ${pct(earned(p, here) / money(p, here))} margin${s ? ` in Store ${s}` : ''}. <em>${eur(earned(p, here))} this week.</em>`,
            note: `${n0(units(p, here))} sold for ${eur(money(p, here))}; they cost ${eur(units(p, here) * p.cost)}. ${p.id === D.promo.id ? 'At full price each one would keep more: the promotion takes the difference. ' : ''}Store ${o[0]} earned the most on them, Store ${o[11]} the least.`,
            rec: { head: `${p.name} · margin`, bars: all.map(x => ({ l: `Store ${x}`, f: earned(p, x) / earned(p, o[0]) * 0.96, v: eur(earned(p, x)), hot: x === s })), rows: [], total: [`Margin ${eur(earned(p))}`, `${pct(earned(p) / money(p))} of sales`], act: 'margin.xlsx' },
            ...files, next: [p.id === D.promo.id ? 'Which promotion loses money?' : 'What sells below cost?', `How are the ${few(p)} doing?`] }
        }
        if (s) {
          const o = D.products.slice().sort((a, b) => earned(b, s) - earned(a, s)), bad = low.find(x => x.s === s), whole = sum(rows.map(q => earned(q))) / sum(rows.map(q => money(q)))
          return { say: `Store ${s} keeps ${pct(total(earned) / total(money))} margin. <em>${eur(total(earned))} this week.</em>`,
            note: `The chain keeps ${pct(whole)}. ${many(o[0])} earned the most here, ${eur(earned(o[0], s))}. ${bad ? `${many(bad.q)} sell below cost here, at ${eur(bad.v)} against a cost of ${eur(bad.q.cost)}.` : 'Nothing is sold below cost here.'}`,
            rec: { head: `Margin · Store ${s}`, rows: [...(bad ? [[bad.q.name, `price ${eur(bad.v)}, cost ${eur(bad.q.cost)}`, pct(bad.v / bad.q.cost - 1), 1]] : []), ...o.slice(0, 5).map(q => [q.name, `earned ${eur(earned(q, s))}`, pct(earned(q, s) / money(q, s))])], total: [`Margin ${eur(total(earned))}`, `${pct(total(earned) / total(money))} of sales`], act: 'margin.xlsx' },
            ...files, next: ['What sells below cost?', `How is Store ${s} doing?`] }
        }
        return { say: `${many(c.q)} sell below cost. <em>In two stores.</em>`,
          note: `Stores ${low.map(x => x.s).join(' and ')} have them at ${eur(c.v)}. They cost ${eur(c.q.cost)}, so each one sold loses ${pct(1 - c.v / c.q.cost)}. The other ten stores sell them at ${eur(c.q.price)}. It looks like a price tag nobody changed back.`,
          rec: { head: 'Margin · this week', rows: [...low.map(x => [x.q.name, `Store ${x.s}, price ${eur(x.v)}`, pct(x.v / x.q.cost - 1), 1]), ...rows.slice(0, 4).map(q => [q.name, `earned ${eur(earned(q))}`, pct(earned(q) / money(q))])], total: ['Margin, all products', big(sum(rows.map(q => earned(q))))], act: 'margin.xlsx' },
          ...files,
          next: ['Which promotion loses money?', 'What is off this morning?'] }
      },

      best({ s, p, low }) {
        if (p) return out.product({ p })
        const o = D.products.slice().sort((a, b) => (money(b, s) - money(a, s)) * (low ? -1 : 1)), t = sum(o.map(q => money(q, s))), a = o[0]
        return { say: `${many(a)} ${low ? 'brought in the least' : 'brought in the most'}. <em>${eur(money(a, s))} this week.</em>`,
          note: `${n0(units(a, s))} sold${s ? ` in Store ${s}` : ' across the chain'}, ${pct(money(a, s) / t) === '0%' ? 'under 1%' : pct(money(a, s) / t)} of all sales. ${many(o[1])} come next with ${eur(money(o[1], s))}.`,
          rec: { head: `Sales by product${s ? ` · ${s}` : ''}`, bars: o.slice(0, 9).map((q, i) => ({ l: q.name, f: money(q, s) / money(low ? o[8] : a, s) * 0.96, v: big(money(q, s)), hot: i === 0 })), wide: 1, rows: [], total: [s ? `Store ${s}` : 'All 12 stores', big(t)], act: 'sales_by_product.xlsx' },
          file: 'sales_by_product.xlsx', sheets: productSheets, next: [s ? `How is Store ${s} doing?` : 'Which stores are behind plan?', low ? 'What is not selling?' : 'What runs out first?'] }
      },

      product({ p }) {
        const o = all.slice().sort((a, b) => units(p, b) - units(p, a)), top = Math.max(...all.map(s => units(p, s))), n = units(p)
        const gone = p.sizes.flatMap((z, zi) => all.filter(s => !p.k[zi][s - 1]).map(s => ({ z, s }))), move = moves.done.filter(l => l.p === p)
        return { say: `${n0(n)} ${few(p)} sold this week. <em>${n0(held(p))} still in stock.</em>`,
          note: `Store ${o[0]} sells the most, ${units(p, o[0])}. Store ${o[11]} the fewest, ${units(p, o[11])}. ${gone.length ? `Sold out in Store ${[...new Set(gone.map(g => g.s))].join(', ')}${gone[0].z === 'One size' ? '' : `: size ${span(gone.map(g => g.z))}`}. ` : 'No size is sold out. '}${move.length ? `Store ${move[0].from} can send ${move[0].n}.` : `At this pace the stock lasts ${(held(p) / pace(p)).toFixed(1)} weeks.`}`,
          rec: { head: `${p.name} · sold`, bars: all.map(s => ({ l: `Store ${s}`, f: units(p, s) / top * 0.96, v: String(units(p, s)), hot: gone.some(g => g.s === s) })), rows: [], total: [`${n0(n)} sold`, `${n0(held(p))} in stock`], act: `${p.id}_by_store.xlsx` },
          file: `${p.id}_by_store.xlsx`, sheets: () => [{ name: p.name, cols: [['Store', 11], ['Size', 9], ['Sold this week', 16, 'n'], ['Sold in 4 weeks', 16, 'n'], ['In stock', 11, 'n']], sum: [2, 3, 4], rows: all.flatMap(s => p.sizes.map((z, zi) => [`Store ${s}`, z, p.w[zi][s - 1], p.m[zi][s - 1], p.k[zi][s - 1]])) }],
          next: [`What is the sell-through on ${few(p)}?`, 'What should I move today?'] }
      },

      brief() {
        const pr = out.promo(), g = gap(7)
        return { say: 'Four things are off. <em>Two need a decision today.</em>',
          note: `Store 7 is ${pct(-g)} behind because its jeans ran out. The knitwear discount costs more than it brings. One till in Store 7 refunds without receipts. Wool coats sell below cost in two stores. Everything else is close to plan.`,
          rec: { head: 'Findings · today 07:30', rows: [['Store 7 behind plan', 'jeans 28–30 sold out', sign(g), 1], ['Knitwear promo', '−30% sells no faster', pr.rec.rows[1][2]], ['Refunds, no receipt', 'Store 7, one cashier', '7', 1], ['Wool coat margin', 'below cost in 2 stores', '−4%']], total: ['4 findings', '2 need a decision'], act: 'findings.xlsx' },
          file: 'findings.xlsx', sheets: () => [{ name: 'Findings', cols: [['Finding', 30], ['Figure', 12], ['Next step', 62]], rows: [['Store 7 behind plan', sign(g), 'Approve 46 pairs of jeans from Store 2'], ['Knitwear promotion too deep', pr.rec.rows[1][2], 'Cut the discount from 30% to 20% in 11 stores'], ['Refunds without a receipt, Store 7', '7', 'Ask finance to review one cashier'], ['Wool coat below cost, Stores 3 and 8', '−4%', 'Set the price back to €329']] }],
          next: ['Why is Store 7 behind plan?', 'Anything odd in the refunds?'] }
      },

      none({ far, tongue }) {
        return { say: tongue ? 'This demo reads English only. <em>Zoe answers in your language.</em>' : far ? 'There is no such store here. <em>The sample has twelve.</em>' : 'I cannot answer that from this sample. <em>And I will not guess.</em>',
          note: 'This demo knows one invented chain: twelve stores, sixteen products, a week of sales, stock, prices, plan, promotions and refunds. Try one of the questions below.',
          rec: { head: 'What this sample holds', rows: [['Stores', '', '12'], ['Products', '', '16'], ['Sizes on sale', '', String(sum(D.products.map(p => p.sizes.length)))], ['Refunds', '', String(D.refunds.length)]], total: ['Nothing else', 'So no guessing'], act: 'sample_chain.xlsx' },
          file: 'sample_chain.xlsx', sheets: dataSheets, next: ['What is off this morning?', 'What should I move today?'] }
      }
    }
    out.worst = e => out.best({ ...e, low: 1 })
    out.report = e => (e.p ? out.product(e) : e.s ? out.plan(e) : out.best(e))

    function storeSheets() {
      return [{ name: 'Sales by store', cols: [['Store', 11], ['Sales', 12, 'e'], ['Plan', 12, 'e'], ['Against plan', 14, 'p'], ...DAYS.map(d => [d, 10, 'e'])], sum: [1, 2], rows: all.map(s => [`Store ${s}`, took(s), plan(s), +gap(s).toFixed(4), ...D.stores[s - 1].days]) }]
    }
    function marginSheets() {
      const line = (name, m, e) => [name, Math.round(m), Math.round(e), +(e / m).toFixed(4)]
      return [{ name: 'Margin by product', cols: [['Product', 20], ['Sales', 12, 'e'], ['Margin', 12, 'e'], ['Margin %', 11, 'p']], sum: [1, 2], rows: D.products.slice().sort((a, b) => earned(b) - earned(a)).map(q => line(q.name, money(q), earned(q))) },
        { name: 'Margin by store', cols: [['Store', 11], ['Sales', 12, 'e'], ['Margin', 12, 'e'], ['Margin %', 11, 'p']], sum: [1, 2], rows: all.map(s => line(`Store ${s}`, sum(D.products.map(q => money(q, s))), sum(D.products.map(q => earned(q, s))))) },
        { name: 'Below cost', cols: [['Store', 11], ['Product', 20], ['Price', 11, 'c'], ['Cost', 11, 'c'], ['Normal price', 14, 'c']], rows: D.products.flatMap(q => Object.keys(q.low).map(s => [`Store ${s}`, q.name, q.low[s], q.cost, q.price])) }]
    }
    function productSheets() {
      return [{ name: 'Sales by product', cols: [['Product', 20], ['Sold', 10, 'n'], ['Sales', 12, 'e'], ['Margin', 12, 'e'], ['In stock', 11, 'n'], ...all.map(s => [`Store ${s}`, 10, 'n'])], sum: [1, 2, 3, 4], rows: D.products.slice().sort((a, b) => money(b) - money(a)).map(p => [p.name, units(p), Math.round(money(p)), Math.round(earned(p)), held(p), ...all.map(s => units(p, s))]) }]
    }
    function promoSheets() {
      return [{ name: 'Discount change', cols: [['Store', 11], ['Product', 20], ['Discount now', 14, 'p'], ['New discount', 14, 'p'], ['Price now', 11, 'c'], ['New price', 11, 'c'], ['Sold before promo', 18, 'n'], ['Sold in promo', 15, 'n'], ['Margin given away', 18, 'e']], sum: [6, 7, 8],
        rows: all.filter(s => s !== D.promo.control).map(s => [`Store ${s}`, P.merino.name, 0.3, 0.2, P.merino.price * 0.7, P.merino.price * 0.8, D.promo.before[s - 1], D.promo.after[s - 1], D.promo.after[s - 1] * P.merino.price * 0.1]) }]
    }
    function refundSheets() {
      return [{ name: 'To review', cols: [['Time', 13], ['Store', 11], ['Cashier', 11], ['Product', 20], ['Units', 9, 'n'], ['Value', 11, 'e'], ['Receipt', 11]], sum: [4, 5], rows: D.refunds.filter(r => !r[5] && r[0] === 7).map(refundRow) },
        { name: 'All refunds', cols: [['Time', 13], ['Store', 11], ['Cashier', 11], ['Product', 20], ['Units', 9, 'n'], ['Value', 11, 'e'], ['Receipt', 11]], sum: [4, 5], rows: D.refunds.map(refundRow) }]
    }
    function refundRow(r) {
      return [r[6], `Store ${r[0]}`, r[1], P[r[2]].name, r[3], r[4], r[5] ? 'yes' : 'no']
    }
    function dataSheets() {
      return [{ name: 'Stock and sales', cols: [['Store', 11], ['Product', 20], ['Size', 9], ['Price', 11, 'c'], ['Cost', 11, 'c'], ['Sold this week', 16, 'n'], ['Sold in 4 weeks', 16, 'n'], ['Days in stock', 14, 'n'], ['In stock', 11, 'n']], sum: [5, 6, 8],
        rows: D.products.flatMap(p => all.flatMap(s => p.sizes.map((z, zi) => [`Store ${s}`, p.name, z, net(p, s), p.cost, p.w[zi][s - 1], p.m[zi][s - 1], days(p, zi, s), p.k[zi][s - 1]]))) }, ...storeSheets(), ...refundSheets().slice(1)]
    }

    let last = null
    const read = text => {
      let t = ' ' + text.toLowerCase().replace(/[’']/g, "'").replace(/[^a-z0-9' -]/g, ' ').replace(/\s+/g, ' ') + ' '
      WORDS.forEach((w, i) => { t = t.replace(new RegExp(`\\b(store|shop) ${w}\\b`), `$1 ${i + 1}`) })
      const m = t.match(/\b(?:stores?|shops?) ?(?:number |no )?(\d+)\b/), s = m ? +m[1] : 0
      const hit = NAMES.find(([, re]) => re.test(t)), kind = INTENTS.find(([, re]) => re.test(t))
      return { t, far: s > 12 || (m && s < 1), s: s <= 12 ? s : 0, p: hit ? P[hit[0]] : null, kind: kind ? kind[0] : null }
    }
    const answer = text => {
      if (/[^\u0000-\u024f\u2000-\u20cf]/.test(text)) return { kind: 'none', ...out.none({ tongue: 1 }) }
      const q = read(text)
      let kind = q.kind, { s, p } = q
      if (q.far) return { kind: 'none', ...out.none({ far: 1 }) }
      if (last && /^ (and|what about|how about|same for) /.test(q.t) && (s || p) && (!kind || kind === 'brief')) kind = last.kind
      if (!kind || (kind === 'plan' && p) || (kind === 'report' && p)) kind = p ? 'product' : s ? 'plan' : kind || 'none'
      if (kind === 'brief' && s) kind = 'plan'
      if ((kind === 'best' || kind === 'worst') && !s && !p && /\b(stores?|shops?)\b/.test(q.t)) kind = 'plan'
      if (kind === 'none' && /^ (hi|hello|hey|good morning|good afternoon|good evening)\b/.test(q.t)) kind = 'brief'
      const a = out[kind]({ s, p })
      last = { kind }
      return { kind, ...a }
    }
    return { answer, kinds: out, moveFile: () => out.moves({ s: 4, p: P.linen }), dataSheets, totals: moves }
  }

  window.zoeBrain = make
})()
