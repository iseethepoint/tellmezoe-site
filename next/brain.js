(() => {
  const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  const FULL = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
  const WORDS = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve']
  const up = x => Math.ceil(x - 1e-9)
  const sum = a => a.reduce((x, y) => x + y, 0)
  const n0 = x => Math.round(x).toLocaleString('en-US')
  const eur = x => (x < 0 ? '−' : '') + '€' + n0(Math.abs(x))
  const cash = x => (x % 1 ? '€' + x.toFixed(2) : eur(x))
  const big = x => (Math.abs(x) < 10000 ? eur(x) : (x < 0 ? '−' : '') + '€' + (Math.abs(x) / 1000).toFixed(1) + 'k')
  const pct = x => (x < 0 ? '−' : '') + Math.abs(Math.round(x * 100)) + '%'
  const sign = x => (Math.round(x * 100) > 0 ? '+' : '') + pct(x)
  const said = x => (Math.round(x * 100) === 0 ? 'level' : `${pct(Math.abs(x))} ${x < 0 ? 'behind' : 'ahead'}`)
  const word = n => WORDS[n - 1] || String(n)
  const cap = s => s[0].toUpperCase() + s.slice(1)
  const list = a => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1])
  const many = p => (p.id === 'jeans' || p.id === 'trousers' ? p.name : p.name.endsWith('dress') ? p.name + 'es' : p.name.endsWith('f') && p.id === 'scarf' ? 'Silk scarves' : p.name + 's')
  const few = p => (p.id === 'boot' ? many(p) : many(p).toLowerCase())
  const one = p => (p.id === 'boot' ? p.name : p.name.toLowerCase())
  const span = zs => (zs[0] === 'One size' ? '' : zs.length === 1 ? zs[0] : `${zs[0]}–${zs[zs.length - 1]}`)

  const NAMES = [['denim', /denim jackets?/], ['jeans', /\bjeans?\b|\bdenim\b/], ['linen', /linen|(?<!\bt-)(?<!\bt )\bshirts?\b/], ['trench', /trench/], ['jacket', /leather jackets?/], ['leather', /leather sneakers?/], ['coat', /\bwool\b|\bcoats?\b/],
    ['cashmere', /cashmere/], ['boot', /chelsea|\bboots?\b/], ['dress', /\bdress(es)?\b/], ['merino', /merino|\bknit\w*|jumpers?|sweaters?/], ['white', /sneakers?|trainers?|\bshoes?\b/], ['tee', /\btees?\b|\bt[- ]?shirts?\b/],
    ['belt', /\bbelts?\b/], ['scarf', /\bscar(f|fs|ves)\b|\bsilk\b/], ['trousers', /trousers?|\bpants\b/], ['jacket', /\bjackets?\b/]]

  const INTENTS = [
    ['source', /(where|how).*\b(number|figure|come from|calculat|get (this|that)|work (this|that|it) out)|show (me )?(the |your )?(calculation|math|working|source|rows|data)|prove it/],
    ['sure', /how sure|are you sure|\btrust\b|reliable|accurate|correct\b/],
    ['safe', /\b(data|it|this|that) (is |be )?(safe|secure)|\bsecurity\b|privacy|gdpr|\bsafe\b|confidential/],
    ['fit', /\bsap\b|\berp\b|oracle|dynamics|netsuite|shopify|odoo|\bpos\b|\bcrm\b|integrat|connect to|which systems?|work with (my|our|what)|\bapi\b/],
    ['fee', /(how much|what|price|cost)\b.*\b(zoe|you|your)\b.*\b(cost|charge|price|fee)|\b(price|cost) of zoe\b|\b(pricing|subscription|licen[sc]e)\b/],
    ['live', /how long.*(set ?up|live|start|implement|onboard|install)|get started|go live|implementation|onboarding/],
    ['about', /what can (you|zoe|i ask)|what do you do|who are you|what are you|what is zoe|\bhelp\b|how do(es)? (you|zoe|this) work|are you (a |an )?(bot|chatbot|ai|human|real)/],
    ['consent', /\bapprove\b|\bconfirm\b|go ahead|do it\b/],
    ['watch', /\balert\b|(tell|let|warn|notify|ping|message|write) me (know )?(when|if|once|as soon)|keep an eye|\bwatch\b|\bevery (day|week|month|morning|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/],
    ['yours', /should (i|we) (close|open|fire|hire|expand|invest|sell the)|\bclose store\b|\bfire\b/],
    ['wait', /(don.?t|do not|didn.?t|not|without) mov|if (i|we) (wait|do nothing)|cost of waiting|leave (it|them)/],
    ['stockouts', /(lose|lost|losing|cost|miss\w*).*(stock.?outs?|sold.?out|out of stock|missing sizes?)|(stock.?outs?|missing sizes?|out of stock).*(lose|lost|cost|sales)/],
    ['refunds', /refund|return(s|ed)?\b|receipts?\b|fraud|suspic|cashier|theft|steal|stolen|\btills?\b|write.?off/],
    ['cut', /(what|which|how much|how big|should|can|could|need|to)\b.*\b(discount|mark.?down|mark down|reduce|put on sale|on sale)\b(?!.*(work|pay|paid|loses?|losing))|\bmark (down|them down)\b/],
    ['promo', /promo|discount|mark.?down|campaign|\boffers?\b|repric|\bon sale\b/],
    ['moves', /\bmov(e|es|ing)\b|transfer|rebalanc|\bsend\b(?! me)|\bship\b|\breceive\b|redistribut|reallocat|allocat|\bneeds?\b.*\b(sneakers|jeans|shirts|coats|boots|stock|sizes)\b/],
    ['through', /sell.?thr(ough|u)/],
    ['sizes', /(which|what|best|top|most popular) sizes?\b/],
    ['out', /\b(run(s|ning)?|ran)\b.*\b(out|short|low)\b|(sold|sells?|selling|stock).?out|\bout of\b|weeks? (of|left)|\bcover\b|shortage|broken|\bmissing\b|reorder|replenish|\benough\b|last(s)? (until|for|how)|how long will/],
    ['price', /\bprice (of|for|should|is|does)\b|how much (is|are|does|do)( an?| the)? (?!.*(stock|revenue|sales|margin|money|discount))|what (does|do) .* cost\b|\bpriced? at\b|price list|what price/],
    ['slow', /\bslow|stuck|dead stock|excess|over.?stock|not sell|isn.?t selling|(does|do)n.?t sell|too much|sitting|surplus|ag(e)?ing/],
    ['margin', /margin|profit|below cost|under cost|too cheap|priced wrong|wrong price|(lose|loses|losing) money|earn/],
    ['stock', /\bstock\b|inventory|\bon hand\b|how many .*(left|have|hold|in (store|shop))|where (can|could|do|are|is)|do we have|have any|\bvalue\b/],
    ['worst', /\bworst|\bleast\b|bottom|weakest|\blowest\b/],
    ['best', /\bbest|\btop\b|\bmost\b|winner|leader|popular|\bhighest\b/],
    ['brief', /\boff\b|\bwrong\b|attention|morning|problem|urgent|finding|summar|\bbrief\b|overview|should i know|worry|priorit|\bnews\b|call first|do first|focus/],
    ['sales', /\bsales\b|revenue|turnover|takings|\bsold\b|\bsell\b|how much (money )?(did|have) (we|i|store)|\btook\b|make on|\bunits\b/],
    ['plan', /\bplan\b|target|behind|ahead|budget|perform|\bwhy\b|how (is|are|did|do)|doing|happened|\bweek\b/],
    ['report', /report|\bfile\b|excel|spreadsheet|export|xlsx|csv|\btable\b|\bpdf\b/]]

  const LACKS = [
    [/last (year|season|month|quarter)|year on year|\byoy\b|previous (year|season|month)|vs last|\bago\b|same week/, 'Last year is', 'It holds one week in March and a plan for it. On your own data Zoe compares with any period your system keeps.', ['Which stores are behind plan?', 'What were total sales this week?']],
    [/\b(january|february|april|june|july|august|september|october|november|december|spring|summer|autumn|winter|christmas|easter|20[12]\d)\b/, 'Other months are', 'It holds one week in March, and pieces sold for four weeks. On your own data Zoe goes back as far as your system does.', ['What were total sales this week?', 'What sold this month?']],
    [/forecast|predict|next (week|month|season|year|quarter)|tomorrow|will we (sell|make|hit)|\bfuture\b/, 'A forecast is', 'It looks back at one week. What it can say about the days ahead is how long the stock will last.', ['What runs out first?', 'What should I move today?']],
    [/\bstaff\w*|employee|sales ?(person|people|man|woman)|\bteam member|\bwho sold|\bwho sells|shift|rota\b/, 'Sales by person are', 'Only refunds are recorded by cashier here.', ['Anything odd in the refunds?', 'Which stores are ahead of plan?']],
    [/customers?\b|footfall|visitors?|traffic|basket|average (ticket|order|sale)|conversion|transactions?|loyalty/, 'Customers and baskets are', 'It counts pieces and money, not visits.', ['What were total sales this week?', 'What sold best this week?']],
    [/\bcolou?rs?\b|\bbrands?\b|supplier|\bcategor|\bcity\b|\bcountry\b|region|\bonline\b|e-?commerce|website/, 'Brand, colour and region are', 'It has twelve numbered stores and sixteen products. On your own data Zoe cuts the figures by whatever your system records.', ['What sold best this week?', 'Which stores are behind plan?']],
    [/shrink|stock ?count|stocktake|inventory count/, 'Stock counts are', 'The nearest thing here is the list of refunds without a receipt.', ['Anything odd in the refunds?', 'What is off this morning?']],
    [/weather|\brain|competitor|market share|\brent\b|\bwages?\b|\btax\b|\bvat\b/, 'That is', 'It holds sales, stock, prices, a plan, one promotion and the refunds.', ['What is off this morning?', 'What should I move today?']]]

  const LABEL = { refunds: 'refunds this week', promo: 'the knitwear promotion', moves: 'transfers', through: 'sell-through this season', out: 'weeks of stock left', slow: 'slow stock', margin: 'margin this week', stock: 'stock on hand', best: 'best sellers', worst: 'slowest sellers', sales: 'sales this week', plan: 'sales against plan', sizes: 'sales by size', price: 'prices', product: 'one product, all stores', report: 'a sales report', cut: 'whether to discount', brief: 'what needs attention' }
  const SKIP = new Set(('a an the this that these those it its is are was were be been do does did have has had i we you me my our your us and or of in on at to for from by with about how what which who where when why can could should would will may please tell show give list find much many more any all some there here than then not no yes ok thanks hi hello hey zoe right now today week weekly day days store stores shop shops chain total overall whole number numbers figure figures per each every one if so just only also get got make made need want know see look at up down out off good bad go going like vs versus against between compare '
    + 'cost costs below above lose loses losing lost makes making sell sells sold sale send sends sent gross net dead board member needs receive receives first next left cover weeks happened miss missed call seller sellers profits value priced price pricing scale scales core plans plant '
    + 'run runs ran running anything something nothing everything anyone someone everyone odd unusual well better worse nice great tell '
    + 'rate month working extend white straight cotton chelsea anywhere doing mark move moved happen happens much sure keep still else really else next into them they their being over under when while other others another give given please thank thanks '
    + 'product products item items piece pieces size sizes price prices money unit units data people first second third').split(' '))
  const VOCAB = 'store stores which what worst best sales stock sizes margin refunds promotion discount transfer transfers sell-through behind ahead plan jeans linen shirts trench leather jacket sneakers coat coats cashmere chelsea boots dress dresses merino jumpers knitwear trousers scarves should move receive selling report revenue profit inventory cashier receipts'.split(' ')

  const KNOWN = NAMES.map(([, re]) => re).concat(INTENTS.map(([, re]) => re), LACKS.map(([re]) => re))

  function near(w) {
    if (w.length < 4 || SKIP.has(w) || VOCAB.includes(w) || KNOWN.some(re => re.test(` ${w} `))) return w
    const lim = w.length > 7 ? 2 : 1
    return VOCAB.find(v => Math.abs(v.length - w.length) <= lim && v[0] === w[0] && dist(v, w) <= lim) || w
  }
  function dist(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i])
    for (let j = 1; j <= b.length; j++) d[0][j] = j
    for (let i = 1; i <= a.length; i++) {
      for (let j = 1; j <= b.length; j++) {
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1)
      }
    }
    return d[a.length][b.length]
  }

  function make(D) {
    const P = {}
    D.products.forEach(p => { P[p.id] = p })
    const all = D.stores.map((_, i) => i + 1)
    const in4 = (p, z, s) => p.d[p.sizes[z] + '|' + s] || 28
    const rate = (p, z, s) => p.m[z][s - 1] / in4(p, z, s) * 7
    const net = (p, s) => p.low[s] || p.price * (p.id === D.promo.id ? 1 - (s === D.promo.control ? 0.2 : 0.3) : 1)
    const units = (p, s) => sum(p.w.map(r => (s ? r[s - 1] : sum(r))))
    const month = (p, s) => sum(p.m.map(r => (s ? r[s - 1] : sum(r))))
    const held = (p, s) => sum(p.k.map(r => (s ? r[s - 1] : sum(r))))
    const steady = (p, s) => sum(p.sizes.map((_, z) => (s ? rate(p, z, s) : sum(all.map(x => rate(p, z, x))))))
    const pace = (p, s) => Math.max(steady(p, s), units(p, s))
    const cover = (p, s) => held(p, s) / pace(p, s)
    const money = (p, s) => (s ? units(p, s) * net(p, s) : sum(all.map(x => units(p, x) * net(p, x))))
    const earned = (p, s) => (s ? units(p, s) * (net(p, s) - p.cost) : sum(all.map(x => units(p, x) * (net(p, x) - p.cost))))
    const took = s => sum(D.stores[s - 1].days), plan = s => D.stores[s - 1].plan, gap = s => took(s) / plan(s) - 1
    const through = p => 1 - held(p) / p.got
    const gone = (p, s) => p.sizes.filter((z, zi) => !p.k[zi][s - 1])
    const T = { took: sum(all.map(took)), plan: sum(all.map(plan)), units: sum(D.products.map(p => units(p))), held: sum(D.products.map(p => held(p))), cost: sum(D.products.map(p => held(p) * p.cost)), money: sum(D.products.map(p => money(p))), earned: sum(D.products.map(p => earned(p))) }
    const storeEarned = s => sum(D.products.map(p => earned(p, s))), storeMoney = s => sum(D.products.map(p => money(p, s)))
    const bars = (f, v, o = all, name = x => `Store ${x}`) => {
      const top = Math.max(...o.map(f))
      return o.map(x => ({ l: name(x), f: f(x) / top * 0.96, v: v(x) }))
    }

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
        l.weeks = sum(l.sizes.map(x => x.has)) / sum(l.sizes.map(x => x.slow))
        if (l.worth > D.trip) return true
        thin.push(l)
        return false
      }).sort((a, b) => b.worth - a.worth)
      return { done, thin, n: sum(done.map(l => l.n)), worth: sum(done.map(l => l.worth)), stores: new Set(done.flatMap(l => [l.from, l.to])).size }
    })()

    const promo = (() => {
      const c = D.promo.control, p = P[D.promo.id], on = all.filter(s => s !== c), full = p.price - p.cost
      const before = sum(on.map(s => D.promo.before[s - 1])), after = sum(on.map(s => D.promo.after[s - 1])), mild = D.promo.after[c - 1] / D.promo.before[c - 1]
      return { c, p, before, after, deep: after / before, mild, lift: after / before / mild - 1, cost: after * p.price * 0.1, kept0: before * full, kept30: after * (p.price * 0.7 - p.cost), kept20: before * mild * (p.price * 0.8 - p.cost) }
    })()

    const over = s => D.products.flatMap(p => (s ? [s] : all).map(t => ({ p, t, w: held(p, t) / steady(p, t), over: sum(p.sizes.map((z, zi) => Math.max(0, p.k[zi][t - 1] - up(rate(p, zi, t) * 6)))) }))).filter(c => c.over > 0).sort((a, b) => b.over * b.p.cost - a.over * a.p.cost)
    const label = l => `${l.p.name} ${span(l.sizes.map(x => x.z))}`.trim()
    const why = (l, x) => `Store ${l.to} has none left and sells ${x.sells.toFixed(1)} a week. Store ${l.from} holds ${x.has} and sells ${x.slow.toFixed(1)} a week.`
    const moveSheets = ls => [{ name: 'Transfers', cols: [['From', 11], ['To', 11], ['Product', 20], ['Size', 9], ['Units', 9, 'n'], ['Margin per unit', 16, 'e'], ['Margin', 12, 'e'], ['Why', 74]], sum: [4, 6],
      rows: ls.flatMap(l => l.sizes.map(x => [`Store ${l.from}`, `Store ${l.to}`, l.p.name, x.z, x.n, l.unit, x.n * l.unit, why(l, x)])) }]
    const thinSheet = { name: 'Not proposed', cols: [['From', 11], ['To', 11], ['Product', 20], ['Units', 9, 'n'], ['Margin', 12, 'e'], ['Why not', 52]],
      rows: moves.thin.map(l => [`Store ${l.from}`, `Store ${l.to}`, l.p.name, l.n, l.worth, `The margin does not cover the €${D.trip} trip.`]) }
    const holds = { head: 'What this sample holds', rows: [['Stores', '', '12'], ['Products', '', '16'], ['Sizes on sale', '', String(sum(D.products.map(p => p.sizes.length)))], ['Refunds', '', String(D.refunds.length)]], total: ['One week in March', 'Nothing else'], act: 'sample_chain.xlsx' }
    const whole = { file: 'sample_chain.xlsx', sheets: dataSheets }
    const demo = '#contact'

    const out = {
      moves({ s, two, p, n: only, dir }) {
        const pair = two && s
        const ls = moves.done.filter(l => (pair ? [l.from, l.to].includes(s) && [l.from, l.to].includes(two) : !s || (dir !== 'to' && l.from === s) || (dir !== 'from' && l.to === s)) && (!p || l.p === p))
        if (!ls.length) {
          const what = p ? few(p) : 'anything'
          return { say: `Nothing to move${s ? ` for Store ${s}` : ''}. <em>That is an answer too.</em>`, note: `No store ${p ? `that sells ${what}` : 'here'} has run out while another holds more than six weeks of ${p ? 'them' : 'the same size'}.`,
            rec: { head: `Transfers · ${s ? `store ${s}` : p.name}`, rows: [['Moves that pay', '', '0']], total: ['Checked every size', 'All 12 stores'], act: '' }, next: ['What should I move today?', 'What runs out first?'] }
        }
        const n = sum(ls.map(l => l.n)), worth = sum(ls.map(l => l.worth)), full = !s && !p
        const how = `A size moves when one store has none left and another holds more than six weeks of its own sales. It gets two weeks of sales, if the margin covers the €${D.trip} trip. ${ls[0].p.name}, size ${ls[0].sizes[0].z}: ${why(ls[0], ls[0].sizes[0])}`
        if (only && ls.length === 1 && only !== n) {
          const l = ls[0], fits = Math.min(only, n)
          return { say: only < n ? `${only} instead of ${n}. <em>Worth ${eur(only * l.unit)}.</em>` : `${n} is the most that pays. <em>Not ${only}.</em>`,
            note: only < n ? `Each of the ${few(l.p)} earns ${cash(l.unit)} in Store ${l.to}. Sending ${only} leaves ${eur((n - only) * l.unit)} of the ${eur(l.worth)} behind. Your call.` : `Store ${l.to} sells about ${sum(l.sizes.map(x => x.sells)).toFixed(0)} a week in the sizes it is missing. ${n} covers two weeks. More would start the same problem there.`,
            rec: { head: 'Transfer · your number', rows: [[label(l), `Store ${l.from} → Store ${l.to}`, String(fits)], ['Proposed', '', String(n)]], total: [`${fits} units`, `Margin ${eur(fits * l.unit)}`], act: 'transfers.xlsx' },
            file: 'transfers.xlsx', sheets: () => moveSheets(ls), how, next: [`What if I don’t move the ${few(l.p)}?`, 'What should I move today?'] }
        }
        return {
          say: `Move ${n0(n)} units. <em>Worth ${big(worth)} in margin.</em>`,
          note: full ? `${cap(word(ls.length))} moves between ${word(moves.stores)} stores. Each size leaves a store that holds more than six weeks of it and goes to one that has sold out. ${cap(word(moves.thin.length))} more were dropped: the margin would not cover the €${D.trip} trip.`
            : ls.length === 1 ? `${ls[0].n} ${few(ls[0].p)} go from Store ${ls[0].from} to Store ${ls[0].to}. Store ${ls[0].to} has none left${span(ls[0].sizes.map(x => x.z)) ? ` in ${span(ls[0].sizes.map(x => x.z))}` : ''} and sells ${sum(ls[0].sizes.map(x => x.sells)).toFixed(0)} a week. Store ${ls[0].from} holds ${sum(ls[0].sizes.map(x => x.has))}, enough for ${ls[0].weeks.toFixed(0)} weeks of its own sales.`
            : cap(ls.map(l => `${l.n} ${few(l.p)} from Store ${l.from} to Store ${l.to}`).join('; ')) + '. Every receiving store has sold out of the size, every sending one holds more than six weeks.',
          rec: { head: 'Transfers · week 11', rows: ls.map(l => [label(l), `Store ${l.from} → Store ${l.to}`, String(l.n)]), total: [`${n0(n)} units · ${full ? moves.stores : new Set(ls.flatMap(l => [l.from, l.to])).size} stores`, `Margin ${big(worth)}`], act: 'transfers.xlsx' },
          file: 'transfers.xlsx', sheets: () => (full ? [...moveSheets(ls), thinSheet] : moveSheets(ls)), how,
          next: full ? ['What if I don’t move them?', 'What should Store 4 receive?'] : ['What should I move today?', s ? `How is Store ${s} doing?` : 'What runs out first?']
        }
      },

      wait({ s, p }) {
        const ls = moves.done.filter(l => (!s || l.from === s || l.to === s) && (!p || l.p === p))
        if (!ls.length) return out.moves({ s, p })
        const worth = sum(ls.map(l => l.worth)), n = sum(ls.map(l => l.n)), v = sum(ls.map(l => l.n * l.p.cost))
        return { say: `Waiting costs about ${eur(worth / 2)} a week. <em>${big(worth)} over two weeks.</em>`,
          note: `The stores that have sold out would sell these ${n0(n)} pieces in two weeks. Until they arrive, ${big(v)} at cost stands where it sells slowly.`,
          rec: { head: 'If nothing moves', rows: ls.slice(0, 9).map(l => [label(l), `Store ${l.to} goes without`, eur(l.worth)]), total: ['Margin missed, 2 weeks', big(worth)], act: 'transfers.xlsx' },
          file: 'transfers.xlsx', sheets: () => moveSheets(ls), how: 'Two weeks of sales in the sizes each store has run out of, times the margin on one piece.', next: ['What should I move today?', 'What runs out first?'] }
      },

      sales({ s, p, day, long, pieces }) {
        if (p && day === null) return out.product({ s, p, long })
        if (p) return { ...out.product({ s, p }), warn: `The sample does not split products by day. This is ${many(p).toLowerCase()} for the whole week.` }
        if (day !== null) {
          const v = x => D.stores[x - 1].days[day], t = sum(all.map(v)), o = all.slice().sort((a, b) => v(b) - v(a))
          if (s) return { ...out.plan({ s }), say: `Store ${s} took ${eur(v(s))} on ${FULL[day]}. <em>${pct(v(s) / took(s))} of its week.</em>` }
          return { say: `${eur(t)} on ${FULL[day]}. <em>${pct(t / T.took)} of the week.</em>`,
            note: `Store ${o[0]} took the most, ${eur(v(o[0]))}. Store ${o[11]} the least, ${eur(v(o[11]))}. The whole week came to ${eur(T.took)}.`,
            rec: { head: `${FULL[day]} · all stores`, bars: bars(v, x => eur(v(x))), rows: [], total: [FULL[day], eur(t)], act: 'sales_by_store.xlsx' },
            file: 'sales_by_store.xlsx', sheets: storeSheets, how: `The sum of ${FULL[day]} in twelve stores, from the sheet “Sales by store”.`, next: ['What were total sales this week?', 'Which stores are behind plan?'] }
        }
        if (s) return out.plan({ s })
        if (long) {
          const o = D.products.slice().sort((a, b) => month(b) - month(a)), t = sum(o.map(q => month(q)))
          return { say: `${n0(t)} pieces in four weeks. <em>${n0(T.units)} of them this week.</em>`, note: `The sample keeps pieces for four weeks and money for one. ${many(o[0])} lead with ${n0(month(o[0]))}, then ${few(o[1])} with ${n0(month(o[1]))}.`,
            rec: { head: 'Sold in four weeks', bars: bars(q => month(q), q => n0(month(q)), o.slice(0, 9), q => q.name), wide: 1, rows: [], total: ['All 16 products', `${n0(t)} pieces`], act: 'sample_chain.xlsx' }, ...whole, how: 'The column “Sold in 4 weeks” added up over every size and store.', next: ['What were total sales this week?', 'What runs out first?'] }
        }
        const v = i => sum(all.map(x => D.stores[x - 1].days[i])), o = [0, 1, 2, 3, 4, 5, 6]
        return { say: `${pieces ? `${n0(T.units)} pieces` : eur(T.took)} this week. <em>${pieces ? `${eur(T.took)} of sales` : `${pct(Math.abs(T.took / T.plan - 1))} ${T.took < T.plan ? 'under' : 'over'} plan`}.</em>`,
          note: `${pieces ? `That is ${sign(T.took / T.plan - 1)}` : `${n0(T.units)} pieces`} in twelve stores, against a plan of ${eur(T.plan)}. Saturday brought ${eur(v(5))}, the most of any day. ${eur(plan(7) - took(7))} of the gap is Store 7.`,
          rec: { head: 'Sales · week 11', bars: bars(v, i => eur(v(i)), o, i => FULL[i]), wide: 1, rows: [], total: [`${n0(T.units)} pieces`, `Took ${eur(T.took)}`], act: 'sales_by_store.xlsx' },
          file: 'sales_by_store.xlsx', sheets: storeSheets, how: 'Twelve stores, seven days, added up. The sheet “Sales by store” has every one of the 84 figures.', next: ['Which stores are behind plan?', 'What sold best this week?'] }
      },

      plan({ s, side, rank }) {
        if (!s) {
          const o = all.slice().sort((a, b) => gap(a) - gap(b)), ahead = o.filter(x => Math.round(gap(x) * 100) > 0).reverse(), behind = o.filter(x => Math.round(gap(x) * 100) < 0), flat = o.filter(x => Math.round(gap(x) * 100) === 0)
          const named = a => list(a.map(x => `Store ${x} ${sign(gap(x))}`))
          const base = { rec: { head: 'Sales against plan', bars: all.map(x => ({ l: `Store ${x}`, f: took(x) / 22000, m: plan(x) / 22000, v: sign(gap(x)), hot: gap(x) < -0.1 })), rows: [], total: [`Took ${big(T.took)}`, `Plan ${big(T.plan)}`], act: 'sales_by_store.xlsx' }, file: 'sales_by_store.xlsx', sheets: storeSheets, how: 'What each store took in seven days, divided by its plan for the week.' }
          if (side === 'ahead') return { ...base, say: rank ? `Store ${ahead[0]} had the best week. <em>${said(gap(ahead[0]))} of plan.</em>` : `${cap(word(ahead.length))} stores are ahead of plan. <em>Store ${ahead[0]} leads by ${pct(gap(ahead[0]))}.</em>`, note: `${rank ? `Store ${all.slice().sort((a, b) => took(b) - took(a))[0]} took the most money, ${eur(Math.max(...all.map(took)))}. Ahead of plan: ` : ''}${named(ahead)}.${flat.length ? ` Store ${flat[0]} is level.` : ''} The other ${word(behind.length)} are behind.`, next: [`How is Store ${ahead[0]} doing?`, 'Which stores are behind plan?'] }
          if (side === 'behind') return { ...base, say: rank ? `Store ${behind[0]} had the worst week. <em>${said(gap(behind[0]))} plan.</em>` : `${cap(word(behind.length))} stores are behind plan. <em>Only Store ${behind[0]} by much.</em>`, note: `${rank ? 'Behind plan: ' : ''}${named(behind)}. The chain took ${eur(T.took)} against ${eur(T.plan)}, and ${eur(plan(behind[0]) - took(behind[0]))} of the shortfall is Store ${behind[0]}.`, next: [`Why is Store ${behind[0]} behind plan?`, 'Which stores are ahead of plan?'] }
          return { ...base, say: `Store ${o[0]} is ${pct(-gap(o[0]))} behind plan. <em>The rest are close to it.</em>`,
            note: `The chain took ${eur(T.took)} against a plan of ${eur(T.plan)}, ${sign(T.took / T.plan - 1)}. ${eur(plan(o[0]) - took(o[0]))} of the shortfall is Store ${o[0]}. Store ${o[11]} is the furthest ahead, ${sign(gap(o[11]))}.`,
            next: [`Why is Store ${o[0]} behind plan?`, 'Which stores are ahead of plan?'] }
        }
        const g = gap(s), d = D.stores[s - 1].days, pl = plan(s), empty = D.products.map(p => ({ p, zs: gone(p, s) })).filter(x => x.zs.length)
        const cheap = D.products.filter(p => p.low[s])
        const share = [0.105, 0.105, 0.115, 0.13, 0.17, 0.215, 0.16], top = D.products.slice().sort((a, b) => money(b, s) - money(a, s))
        const base = { head: `Store ${s} · week 11`, bars: d.map((v, i) => ({ l: DAYS[i], f: v / (pl * 0.24), m: share[i] / 0.24, v: eur(v), hot: v < pl * share[i] * 0.86 })), total: [`Took ${eur(took(s))}`, `Plan ${eur(pl)}`], act: `store_${s}.xlsx` }
        const file = { file: `store_${s}.xlsx`, how: `Seven days of sales in Store ${s} against its plan. The marks on the bars are the plan for each day.`, sheets: () => [{ name: `Store ${s}`, cols: [['Product', 20], ['Size', 9], ['Sold this week', 16, 'n'], ['Sold in 4 weeks', 16, 'n'], ['In stock', 11, 'n'], ['Weeks left at the 4-week pace', 30, 'd']], sum: [2, 3, 4],
          rows: D.products.flatMap(p => p.sizes.map((z, zi) => [p.name, z, p.w[zi][s - 1], p.m[zi][s - 1], p.k[zi][s - 1], +(p.k[zi][s - 1] / rate(p, zi, s)).toFixed(1)])) }] }
        if (g < -0.1) {
          const j = P.jeans, zs = ['28', '29', '30'], lost = lostJeans(), spare = moves.done.find(l => l.p === j)
          return { say: `Store ${s} is ${pct(-g)} behind plan. <em>Jeans 28–30 ran out on ${FULL[2]}.</em>`,
            note: `Jeans 28–30 were selling ${(lost / 4 / j.price).toFixed(1)} pairs a day. Four days without them cost about ${eur(lost)} of the ${eur(pl - took(s))} gap. Store ${spare.from} has ${spare.n} pairs of the same sizes to spare.`,
            rec: { ...base, rows: [['Jeans 28–30', 'sold out Wednesday night', '0', 1], [`Same sizes, Store ${spare.from}`, 'can spare', String(spare.n)]] }, ...file, next: [`What should Store ${s} receive?`, `What sold best in Store ${s}?`] }
        }
        const tail = empty.length ? `Out of stock: ${empty.map(x => `${one(x.p)} ${span(x.zs)}`.trim()).join(', ')}.` : 'No size has run out.'
        return { say: `Store ${s} is ${Math.round(g * 100) === 0 ? 'on plan' : `${pct(Math.abs(g))} ${g > 0 ? 'ahead of' : 'behind'} plan`}. <em>${cheap.length ? 'One price there needs a look.' : g > 0.05 ? 'The best week in the chain.' : g < 0 && empty.length ? 'Some sizes are missing.' : 'Nothing unusual there.'}</em>`,
          note: `It took ${eur(took(s))} against ${eur(pl)}. ${many(top[0])} and ${few(top[1])} brought in the most, ${eur(money(top[0], s))} and ${eur(money(top[1], s))}. ${cheap.length ? `${many(cheap[0])} are priced below cost. ` : ''}${tail}`,
          rec: { ...base, rows: [...cheap.map(p => [p.name, 'priced below cost', eur(p.low[s]), 1]), ...empty.map(x => [`${x.p.name} ${span(x.zs)}`.trim(), 'out of stock', '0', 1])] }, ...file, next: empty.length ? [`What should Store ${s} receive?`, 'Which stores are behind plan?'] : [`What sold best in Store ${s}?`, 'Which stores are behind plan?'] }
      },

      compare({ s, two, stores }) {
        const row = (l, f) => [l, '', `${f(s)} / ${f(two)}`], best = x => D.products.slice().sort((a, b) => money(b, x) - money(a, x))[0]
        const [hi, lo] = gap(s) >= gap(two) ? [s, two] : [two, s], m = x => storeEarned(x) / storeMoney(x), same = sign(gap(hi)) === sign(gap(lo))
        return { warn: stores.length > 2 ? 'I compare two at a time.' : '', say: same ? `Level against plan, ${sign(gap(hi))} each. <em>Store ${took(s) > took(two) ? s : two} is the bigger one.</em>` : `Store ${hi} did better against plan. <em>${said(gap(hi))[0].toUpperCase() + said(gap(hi)).slice(1)}. Store ${lo} is ${said(gap(lo))}.</em>`,
          note: `Store ${s} took ${eur(took(s))}, Store ${two} took ${eur(took(two))}. They keep ${pct(m(s))} and ${pct(m(two))} margin. ${best(s) === best(two) ? `${many(best(s))} sell best in both.` : `Best seller: ${one(best(s))} in Store ${s}, ${one(best(two))} in Store ${two}.`}`,
          rec: { head: `Store ${s} / store ${two}`, rows: [row('Took', x => eur(took(x))), row('Against plan', x => sign(gap(x))), row('Margin', x => pct(m(x))), row('Pieces sold', x => n0(sum(D.products.map(p => units(p, x))))), row('Pieces in stock', x => n0(sum(D.products.map(p => held(p, x)))))], total: ['Week 11', `Store ${s} / Store ${two}`], act: 'sales_by_store.xlsx' },
          file: 'sales_by_store.xlsx', sheets: () => [...storeSheets(), marginSheets()[1]], how: 'The same five lines for both stores, from the sheets “Sales by store” and “Margin by store”.', next: [`How is Store ${lo} doing?`, `What should Store ${lo} receive?`] }
      },

      promo({ s, only1 } = {}) {
        const { c, p, before, after, deep, mild, lift, cost, kept0, kept30, kept20 } = promo
        return { warn: only1 ? 'There is one promotion in this sample.' : s === c ? `Store ${c} is the one that works: −20% sold ${pct(mild - 1)} more jumpers.` : '', say: `Knitwear at −30% earns ${eur(kept0 - kept30)} less a week. <em>20% would break even.</em>`,
          note: `Eleven stores sold ${before} jumpers a week at full price and kept ${eur(kept0)}. At −30% they sold ${after} and kept ${eur(kept30)}. Store ${c} went to −20% and sold ${pct(mild - 1)} more; at that rate the eleven would keep about ${eur(Math.round(kept20 / 100) * 100)}. Cut to 20% if the stock has to go. Stop if it does not.`,
          rec: { head: 'Promo check · knitwear', bars: [{ l: 'Full price', f: kept0 / 10400, v: eur(kept0) }, { l: 'At −30%', f: kept30 / 10400, v: eur(kept30), hot: 1 }, { l: 'At −20%', f: kept20 / 10400, v: '~' + eur(Math.round(kept20 / 100) * 100) }],
            rows: [['Extra sales, −30% over −20%', '', sign(lift)], ['Margin those ten points cost', '11 stores, one week', eur(cost), 1]], total: ['Margin kept, a week', 'Suggested −20%'], act: 'promo_change.xlsx' },
          file: 'promo_change.xlsx', sheets: promoSheets, how: `Pieces sold times what is left after cost. Full price ${before} × ${cash(p.price - p.cost)}. At −30%, ${after} × ${cash(p.price * 0.7 - p.cost)}. At −20%, ${before} × ${mild.toFixed(2)} × ${cash(p.price * 0.8 - p.cost)}.`, next: ['What sells below cost?', 'What is the margin on knitwear?'] }
      },

      cut({ s, p }) {
        if (p && p.id === D.promo.id) return out.promo()
        if (!p) {
          const left = sum(over().map(c => c.over)), n = moves.n
          return { ...out.slow({ s }), say: 'Nothing yet. <em>Move it first.</em>', note: `${n0(left)} pieces stand in stores that hold more than six weeks of them. ${n0(n)} have a store that has sold out of the same size and would sell them at full price. Look at a discount for what is left after that.`, next: ['What should I move today?', 'Which promotion loses money?'] }
        }
        const low = Object.keys(p.low), v = through(p), w = cover(p), fine = v >= 0.4
        return { say: low.length ? `No discount on ${few(p)}. <em>Fix two prices first.</em>` : fine ? `None. <em>${many(p)} sell without one.</em>` : `Not yet. <em>Move the ${few(p)} first.</em>`,
          note: `${pct(v)} of the season’s ${few(p)} are sold and the rest will last ${w.toFixed(1)} weeks. ${low.length ? `Stores ${list(low)} already sell them at ${eur(p.low[low[0]])}, below the cost of ${eur(p.cost)}. That looks like a mistake.` : fine ? 'A discount would give margin away on pieces that sell anyway.' : 'Three sizes are sold out in Store 7 and standing still in Store 2. A discount would not fix that.'}`,
          rec: { head: `${p.name} · discount?`, rows: [['Sell-through', 'season', pct(v)], ['Stock lasts', '', `${w.toFixed(1)} wks`], ['Price now', '', eur(p.price)], ['Cost', '', eur(p.cost)], ...low.map(x => [`Store ${x}`, 'below cost', eur(p.low[x]), 1])], total: ['Suggested discount', 'None'], act: `${p.id}_by_store.xlsx` },
          file: `${p.id}_by_store.xlsx`, sheets: productSheet(p), how: 'A product that has passed 40% sell-through with a few weeks of stock left does not need help. The 40% line is part of this sample.', next: [`How are the ${few(p)} doing?`, 'Which promotion loses money?'] }
      },

      refunds({ s, count }) {
        const bad = D.refunds.filter(r => !r[5]), back = sum(D.refunds.map(r => r[3]))
        const file = { file: 'refunds_store7.xlsx', sheets: refundSheets }, how = 'Every refund of the week with its time, cashier and receipt is in the sheet “All refunds”.'
        if (s && s !== 7) {
          const mine = D.refunds.filter(r => r[0] === s), none = mine.filter(r => !r[5]), v = sum(mine.map(r => r[4]))
          if (!mine.length) return { say: `No refunds in Store ${s}. <em>Not this week.</em>`, note: `The chain made ${D.refunds.length}, ${bad.length} of them without a receipt.`, rec: { head: `Refunds · store ${s}`, rows: [['Refunds', '', '0']], total: ['This week', `Store ${s}`], act: 'refunds_store7.xlsx' }, ...file, how, next: ['Anything odd in the refunds?', `How is Store ${s} doing?`] }
          return { say: `${cap(word(mine.length))} refund${mine.length > 1 ? 's' : ''} in Store ${s}. <em>${none.length ? `${cap(word(none.length))} without a receipt.` : mine.length > 1 ? 'All with a receipt.' : 'With a receipt.'}</em>`,
            note: `${eur(v)} in total. Nothing stands out next to Store 7, where one cashier made seven without a receipt.`,
            rec: { head: `Refunds · store ${s}`, rows: mine.map(r => [`${P[r[2]].name}${r[3] > 1 ? ` × ${r[3]}` : ''}`, `${r[6]} · ${r[5] ? 'receipt' : 'no receipt'}`, eur(r[4]), r[5] ? 0 : 1]), total: [`${mine.length} refunds`, eur(v)], act: 'refunds_store7.xlsx' }, ...file, how, next: ['Anything odd in the refunds?', `How is Store ${s} doing?`] }
        }
        const here = bad.filter(r => r[0] === 7), v = sum(here.map(r => r[4]))
        return { say: count ? `${D.refunds.length} refunds, ${(back / T.units * 100).toFixed(1)}% of pieces sold. <em>${cap(word(here.length))} need a look.</em>` : `${cap(word(here.length))} refunds, one till. <em>Store 7, no receipts.</em>`,
          note: `The chain took back ${back} pieces in ${D.refunds.length} refunds, ${(back / T.units * 100).toFixed(1)}% of what it sold. ${cap(word(bad.length))} had no receipt. ${cap(word(here.length))} of those came from one cashier in Store 7, all after 19:30, ${eur(v)} in total. It may have a simple reason. It is worth a look.`,
          rec: { head: 'No receipt · Store 7', rows: here.map(r => [`${P[r[2]].name}${r[3] > 1 ? ` × ${r[3]}` : ''}`, `${r[6]} · cashier ${r[1]}`, eur(r[4])]), total: [`${here.length} refunds`, eur(v)], act: 'refunds_store7.xlsx' }, ...file, how, next: ['Why is Store 7 behind plan?', 'What is off this morning?'] }
      },

      out({ s, p, z, already }) {
        if (p && z) return out.size({ s, p, z })
        const holes = D.products.flatMap(q => q.sizes.map((x, zi) => ({ p: q, z: x, zi }))).flatMap(x => (s ? [s] : all).filter(t => !x.p.k[x.zi][t - 1]).map(t => ({ ...x, t })))
        const how = 'Pieces in stock divided by weekly sales. Weekly sales is the faster of two: this week, or the last four weeks without the days a size was sold out.'
        const file = o => ({ file: 'stock_cover.xlsx', how, sheets: () => [{ name: 'Cover', cols: [['Product', 20], ['In stock', 11, 'n'], ['Sold this week', 16, 'n'], ['4-week pace', 13, 'd'], ['Weeks left', 12, 'd']], rows: o.map(q => [q.name, held(q, s), units(q, s), +steady(q, s).toFixed(1), +cover(q, s).toFixed(1)]) },
          { name: 'Sold out', cols: [['Store', 11], ['Product', 20], ['Size', 9], ['Sells per week', 15, 'd']], rows: holes.map(h => [`Store ${h.t}`, h.p.name, h.z, +rate(h.p, h.zi, h.t).toFixed(1)]) }] })
        if (p) {
          const empty = (s ? [s] : all).filter(t => gone(p, t).length), w = cover(p, s), mv = moves.done.find(l => l.p === p && (!s || l.to === s))
          const lost = s ? gone(p, s) : [], kept = s ? p.sizes.map((_, zi) => zi).filter(zi => p.k[zi][s - 1]) : [], rest = lost.length && kept.length ? sum(kept.map(zi => p.k[zi][s - 1])) / sum(kept.map(zi => Math.max(rate(p, zi, s), p.w[zi][s - 1]))) : 0
          if (lost.length) return { say: `${span(lost) ? `Size ${span(lost)} is` : cap(few(p)) + ' are'} already out in Store ${s}. <em>${rest ? `The other sizes last ${rest.toFixed(1)} weeks.` : 'None left.'}</em>`,
            note: `${rest ? `${n0(held(p, s))} pieces are left there in ${span(kept.map(zi => p.sizes[zi]))}. ` : ''}The missing ${lost.length > 1 ? 'sizes' : 'size'} sold ${sum(lost.map(z => rate(p, p.sizes.indexOf(z), s))).toFixed(0)} a week. ${mv ? `Store ${mv.from} can send ${mv.n}.` : 'No other store has enough of them to spare.'}`,
            rec: { head: `${p.name} · store ${s}`, rows: p.sizes.map((z, zi) => [z === 'One size' ? z : `Size ${z}`, `sells ${rate(p, zi, s).toFixed(1)} a week`, `${p.k[zi][s - 1]} left`, p.k[zi][s - 1] ? 0 : 1]), total: [`Store ${s}`, `${n0(held(p, s))} in stock`], act: 'stock_cover.xlsx' }, ...file([p]), next: [mv ? `What should Store ${s} receive?` : 'What runs out first?', `How are the ${few(p)} doing?`] }
          return { say: `${w.toFixed(1)} weeks of ${few(p)}${s ? ` in Store ${s}` : ' left'}. <em>${empty.length ? `${s ? `Size ${span(gone(p, s))}` : `Store ${list(empty)}`} already out.` : 'No size is missing.'}</em>`,
            note: `${n0(held(p, s))} in stock, selling about ${n0(pace(p, s))} a week. ${empty.length && !s ? `Sold out: ${empty.map(t => `size ${span(gone(p, t))} in Store ${t}`).join(', ')}. ` : ''}${mv ? `Store ${mv.from} can send ${mv.n} to Store ${mv.to}.` : ''}`,
            rec: { head: `${p.name} · weeks left`, bars: all.map(t => ({ l: `Store ${t}`, f: Math.min(0.96, cover(p, t) / 12), v: cover(p, t).toFixed(1), hot: gone(p, t).length > 0 || t === s })), rows: [], total: [`${n0(held(p, s))} in stock`, `${w.toFixed(1)} weeks`], act: 'stock_cover.xlsx' }, ...file([p]), next: [mv ? 'What should I move today?' : 'What runs out first?', `How are the ${few(p)} doing?`] }
        }
        if (already) {
          const by = D.products.flatMap(q => (s ? [s] : all).map(t => ({ q, t, zs: gone(q, t) }))).filter(x => x.zs.length).map(x => ({ ...x, v: sum(x.zs.map(y => rate(x.q, x.q.sizes.indexOf(y), x.t))) })).sort((a, b) => b.v - a.v)
          const fix = sum(moves.done.filter(l => !s || l.to === s).map(l => l.sizes.length)), where = new Set(by.map(x => x.t)).size
          if (!by.length) return { say: `No size is missing in Store ${s}. <em>All 16 products are there.</em>`, note: 'Every size of every product has at least one piece in stock.', rec: { head: `Sold out · store ${s}`, rows: [['Sizes missing', '', '0']], total: ['Checked every size', `Store ${s}`], act: '' }, next: ['Which sizes are sold out?', `How is Store ${s} doing?`] }
          return { say: `${holes.length} size${holes.length > 1 ? 's are' : ' is'} sold out${s ? ` in Store ${s}` : ''}. <em>${fix ? `${cap(word(fix))} can be filled today.` : 'No store can spare them.'}</em>`,
            note: `${s ? '' : `They are missing in ${word(where)} stores. `}${many(by[0].q)}${span(by[0].zs) ? ` ${span(by[0].zs)}` : ''} in Store ${by[0].t} hurt the most: they sold ${by[0].v.toFixed(0)} a week. ${fix ? 'The transfer list fills the ones another store can spare.' : ''}`,
            rec: { head: `Sold out${s ? ` · store ${s}` : ' · all stores'}`, rows: by.slice(0, 8).map((x, i) => [`${x.q.name} ${span(x.zs)}`.trim(), `Store ${x.t}`, `${x.v.toFixed(0)} a week`, i ? 0 : 1]), total: [by.length > 8 ? `and ${by.length - 8} more` : `${holes.length} sizes`, 'What they sold'], act: 'stock_cover.xlsx' }, ...file(D.products), next: ['What should I move today?', 'How much do we lose on missing sizes?'] }
        }
        const kept = q => { const zs = q.sizes.map((_, zi) => zi).filter(zi => !s || q.k[zi][s - 1]); return zs.length ? sum(zs.map(zi => (s ? q.k[zi][s - 1] : sum(q.k[zi])))) / Math.max(sum(zs.map(zi => (s ? rate(q, zi, s) : sum(all.map(x => rate(q, zi, x)))))), sum(zs.map(zi => (s ? q.w[zi][s - 1] : sum(q.w[zi]))))) : 99 }
        const o = D.products.slice().sort((a, b) => kept(a) - kept(b)), a = o[0], b = o[1], lost = s ? D.products.filter(q => gone(q, s).length) : []
        if (s) return { say: `${many(a)} run out first. <em>${kept(a).toFixed(1)} weeks left in Store ${s}.</em>`,
          note: `${many(b)} are next with ${kept(b).toFixed(1)} weeks. ${lost.length ? `Already gone there: ${lost.map(q => `${one(q)} ${span(gone(q, s))}`.trim()).join(', ')}.` : 'No size is missing there yet.'}`,
          rec: { head: `Weeks of stock · store ${s}`, bars: o.slice(0, 9).map((q, i) => ({ l: q.name, f: Math.min(0.96, kept(q) / 9), v: kept(q).toFixed(1), hot: i === 0 })), wide: 1, rows: [], total: ['First nine of 16', `Store ${s}`], act: 'stock_cover.xlsx' }, ...file(o), next: [lost.length ? `What should Store ${s} receive?` : 'What should I move today?', `How is Store ${s} doing?`] }
        return { say: `${many(a)} run out first. <em>About ${word(Math.round(cover(a)))} weeks left.</em>`,
          note: `The chain has ${n0(held(a))} and sells ${n0(pace(a))} a week. ${many(b)} are next with ${cover(b).toFixed(1)} weeks${b.id === D.promo.id ? ', because the promotion speeds them up' : ''}. ${holes.length} sizes are already gone from a store that still sells them.`,
          rec: { head: 'Weeks of stock left', bars: o.slice(0, 9).map((q, i) => ({ l: q.name, f: cover(q) / 9, v: cover(q).toFixed(1), hot: i === 0 })), wide: 1, rows: [], total: ['First nine of 16', 'All 12 stores'], act: 'stock_cover.xlsx' }, ...file(o), next: ['Which sizes are sold out?', 'What should I move today?'] }
      },

      stockouts() {
        const rows = D.products.flatMap(p => p.sizes.map((z, zi) => ({ p, z, zi }))).flatMap(x => all.filter(t => !x.p.k[x.zi][t - 1]).map(t => ({ ...x, t, v: rate(x.p, x.zi, t) * net(x.p, t) })))
        const by = Object.values(rows.reduce((m, r) => { const k = r.p.id + r.t; (m[k] = m[k] || { p: r.p, t: r.t, zs: [], v: 0 }).zs.push(r.z); m[k].v += r.v; return m }, {})).sort((a, b) => b.v - a.v), t = sum(rows.map(r => r.v))
        return { say: `About ${big(t)} of sales a week. <em>From ${rows.length} missing sizes.</em>`,
          note: `That is what these sizes sold a week while they were in stock. ${many(by[0].p)} in Store ${by[0].t} are the largest part. In Store 7, four days without jeans 28–30 cost about ${eur(lostJeans())} this week.`,
          rec: { head: 'Missing sizes · a week', rows: by.slice(0, 7).map((r, i) => [`${r.p.name} ${span(r.zs)}`.trim(), `Store ${r.t}`, eur(r.v), i === 0 ? 1 : 0]), total: [by.length > 7 ? `and ${by.length - 7} more` : `${rows.length} sizes`, `${eur(t)} a week`], act: 'missing_sizes.xlsx' },
          file: 'missing_sizes.xlsx', sheets: () => [{ name: 'Missing sizes', cols: [['Store', 11], ['Product', 20], ['Size', 9], ['Sold a week when in stock', 26, 'd'], ['Sales a week', 14, 'e']], sum: [4], rows: rows.sort((a, b) => b.v - a.v).map(r => [`Store ${r.t}`, r.p.name, r.z, +rate(r.p, r.zi, r.t).toFixed(1), Math.round(r.v)]) }],
          how: 'For every size a store has run out of: what it sold a week while in stock, times its price there.', next: ['What should I move today?', 'Why is Store 7 behind plan?'] }
      },

      slow({ s, p }) {
        if (p) return out.product({ s, p })
        const cells = over(s), show = cells.slice(0, 7)
        if (!cells.length) return { say: `Nothing is stuck${s ? ` in Store ${s}` : ''}. <em>Every size is moving.</em>`, note: 'No size there covers more than six weeks of its own sales.', rec: { head: `Slow stock · store ${s}`, rows: [['Over six weeks', '', '0']], total: ['Checked every size', `Store ${s}`], act: '' }, next: ['What is not selling?', 'What runs out first?'] }
        const n = sum(cells.map(c => c.over)), v = sum(cells.map(c => c.over * c.p.cost)), a = cells[0]
        return { say: `${n0(n)} pieces are in the wrong store. <em>${big(v)} at cost.</em>`,
          note: `This is what ${s ? `Store ${s}` : 'each store'} holds beyond six weeks of its own sales. ${many(a.p)} in Store ${a.t} tie up the most. ${s ? '' : `${moves.n} of them have a better place to go today.`}`,
          rec: { head: `Over six weeks${s ? ` · store ${s}` : ' of stock'}`, rows: show.map((c, i) => [c.p.name, `Store ${c.t}, ${c.w.toFixed(1)} weeks`, String(c.over), i === 0 ? 1 : 0]).concat(cells.length > 7 ? [[`and ${cells.length - 7} more`, 'smaller amounts', String(n - sum(show.map(c => c.over)))]] : []), total: [`${n0(n)} pieces`, `${big(v)} at cost`], act: 'slow_stock.xlsx' },
          file: 'slow_stock.xlsx', sheets: () => [{ name: 'Slow stock', cols: [['Store', 11], ['Product', 20], ['Pieces over 6 weeks', 20, 'n'], ['At cost', 12, 'e'], ['Weeks of stock', 15, 'd']], sum: [2, 3], rows: cells.map(c => [`Store ${c.t}`, c.p.name, c.over, c.over * c.p.cost, +c.w.toFixed(1)]) }],
          how: 'For every size in every store: stock minus six weeks of its own sales, at the four-week pace. Only what is left above zero counts.', next: ['What should I move today?', 'What should I put on sale?'] }
      },

      through({ s, p, shops }) {
        const o = D.products.slice().sort((a, b) => through(a) - through(b)), a = p || o[0], v = through(a)
        return { say: `${many(a)} are at ${pct(v)} sell-through. <em>${v < 0.4 ? 'Below the line of 40%.' : v > 0.6 ? 'Selling well.' : 'On its way.'}</em>`, warn: s ? `Deliveries are not split by store here, so this is the whole chain, not Store ${s}.` : shops ? 'Deliveries are not split by store here, so this is by product.' : '',
          note: `${n0(a.got)} received this season, ${n0(a.got - held(a))} sold, ${n0(held(a))} left. ${a.id === 'jeans' ? 'Part of the reason: sizes 28–30 are sold out in Store 7 and standing still in Store 2.' : `The chain runs from ${pct(through(o[0]))} for ${few(o[0])} to ${pct(through(o[o.length - 1]))} for ${few(o[o.length - 1])}.`}`,
          rec: { head: 'Sell-through · season', bars: o.slice(0, 9).concat(o.indexOf(a) > 8 ? [a] : []).map(q => ({ l: q.name, f: through(q), m: 0.4, v: pct(through(q)), hot: through(q) < 0.4 })), wide: 1, rows: [], total: ['Mark is at 40%', `${o.filter(q => through(q) < 0.4).length} below it`], act: 'sell_through.xlsx' },
          file: 'sell_through.xlsx', sheets: () => [{ name: 'Sell-through', cols: [['Product', 20], ['Received', 11, 'n'], ['Sold', 11, 'n'], ['In stock', 11, 'n'], ['Sell-through', 13, 'p']], sum: [1, 2, 3], rows: o.map(q => [q.name, q.got, q.got - held(q), held(q), +through(q).toFixed(4)]) }],
          how: `Pieces sold divided by pieces received this season: ${n0(a.got - held(a))} ÷ ${n0(a.got)}.`, next: ['What should I move today?', `Should I discount the ${few(a)}?`] }
      },

      margin({ s, p, low: cheap, rank, down }) {
        const low = D.products.flatMap(q => Object.keys(q.low).map(x => ({ q, s: +x, v: q.low[x] }))), c = low[0], rows = D.products.slice().sort((a, b) => earned(b) - earned(a))
        const files = { file: 'margin.xlsx', sheets: marginSheets, how: 'Pieces sold times price in that store minus cost. The sheets give it by product and by store.' }
        if (rank && !p) {
          const o = all.slice().sort((a, b) => (storeEarned(b) - storeEarned(a)) * (down ? -1 : 1))
          return { say: `Store ${o[0]} earns the ${down ? 'least' : 'most'}. <em>${eur(storeEarned(o[0]))} this week.</em>`,
            note: `Then Store ${o[1]} with ${eur(storeEarned(o[1]))} and Store ${o[2]} with ${eur(storeEarned(o[2]))}. The chain keeps ${eur(T.earned)}, ${pct(T.earned / T.money)} of sales.`,
            rec: { head: 'Margin by store', bars: bars(storeEarned, x => eur(storeEarned(x))).map((b, i) => ({ ...b, hot: i + 1 === o[0] })), rows: [], total: ['All 12 stores', eur(T.earned)], act: 'margin.xlsx' }, ...files, next: [`What is the margin in Store ${o[0]}?`, 'What sells below cost?'] }
        }
        if (p && (p !== c.q || s)) {
          const o = all.slice().sort((a, b) => earned(p, b) - earned(p, a)), here = s || 0
          return { say: `${many(p)} keep ${pct(earned(p, here) / money(p, here))} margin${s ? ` in Store ${s}` : ''}. <em>${eur(earned(p, here))} this week.</em>`,
            note: `${n0(units(p, here))} sold for ${eur(money(p, here))}; they cost ${eur(units(p, here) * p.cost)}. ${p.id === D.promo.id ? 'At full price each one would keep more: the promotion takes the difference. ' : ''}Store ${o[0]} earned the most on them, Store ${o[11]} the least.`,
            rec: { head: `${p.name} · margin`, bars: all.map(x => ({ l: `Store ${x}`, f: Math.max(0, earned(p, x)) / earned(p, o[0]) * 0.96, v: eur(earned(p, x)), hot: x === s })), rows: [], total: [`Margin ${eur(earned(p))}`, `${pct(earned(p) / money(p))} of sales`], act: 'margin.xlsx' },
            ...files, next: [p.id === D.promo.id ? 'Which promotion loses money?' : 'What sells below cost?', `How are the ${few(p)} doing?`] }
        }
        if (s) {
          const o = D.products.slice().sort((a, b) => earned(b, s) - earned(a, s)), bad = low.find(x => x.s === s)
          return { say: `Store ${s} keeps ${pct(storeEarned(s) / storeMoney(s))} margin. <em>${eur(storeEarned(s))} this week.</em>`,
            note: `The chain keeps ${pct(T.earned / T.money)}. ${many(o[0])} earned the most here, ${eur(earned(o[0], s))}. ${bad ? `${many(bad.q)} sell below cost here, at ${eur(bad.v)} against a cost of ${eur(bad.q.cost)}.` : 'Nothing is sold below cost here.'}`,
            rec: { head: `Margin · Store ${s}`, rows: [...(bad ? [[bad.q.name, `price ${eur(bad.v)}, cost ${eur(bad.q.cost)}`, pct(bad.v / bad.q.cost - 1), 1]] : []), ...o.slice(0, 5).map(q => [q.name, `earned ${eur(earned(q, s))}`, pct(earned(q, s) / money(q, s))])], total: [`Margin ${eur(storeEarned(s))}`, `${pct(storeEarned(s) / storeMoney(s))} of sales`], act: 'margin.xlsx' },
            ...files, next: ['What sells below cost?', `How is Store ${s} doing?`] }
        }
        if (cheap || p) return { say: `${many(c.q)} sell below cost. <em>In two stores.</em>`,
          note: `Stores ${low.map(x => x.s).join(' and ')} have them at ${eur(c.v)}. They cost ${eur(c.q.cost)}, so each one sold loses ${pct(1 - c.v / c.q.cost)}. The other ten stores sell them at ${eur(c.q.price)}. It looks like a price tag nobody changed back.`,
          rec: { head: 'Below cost · this week', rows: [...low.map(x => [x.q.name, `Store ${x.s}, price ${eur(x.v)}`, pct(x.v / x.q.cost - 1), 1]), ['Same coat', 'ten other stores', eur(c.q.price)], ['Its cost', '', eur(c.q.cost)]], total: ['Every other product', 'sells above cost'], act: 'margin.xlsx' }, ...files, next: ['Which promotion loses money?', 'What is my total margin?'] }
        return { say: `The chain keeps ${pct(T.earned / T.money)} margin. <em>${big(T.earned)} this week.</em>`,
          note: `On ${eur(T.money)} of sales. ${many(rows[0])} earned the most, ${eur(earned(rows[0]))}. The weakest is knitwear at ${pct(earned(P.merino) / money(P.merino))}, because of the promotion. ${many(c.q)} sell below cost in Stores ${low.map(x => x.s).join(' and ')}.`,
          rec: { head: 'Margin · this week', rows: rows.slice(0, 7).map(q => [q.name, `earned ${eur(earned(q))}`, pct(earned(q) / money(q))]), total: ['All 16 products', `${big(T.earned)} · ${pct(T.earned / T.money)}`], act: 'margin.xlsx' }, ...files, next: ['Which store makes the most profit?', 'What sells below cost?'] }
      },

      stock({ s, p, z, rank, down }) {
        if (p && z) return out.size({ s, p, z })
        if (p) return out.product({ s, p, left: 1 })
        const h = x => sum(D.products.map(q => held(q, x))), file = { file: 'stock.xlsx', how: 'Pieces on hand times what they cost. The file has every size in every store.', sheets: () => [dataSheets()[0]] }
        if (rank || s) {
          const o = all.slice().sort((a, b) => (h(b) - h(a)) * (down ? -1 : 1)), v = x => sum(D.products.map(q => held(q, x) * q.cost)), a = s || o[0]
          return { say: s ? `Store ${s} holds ${n0(h(s))} pieces. <em>${big(v(s))} at cost.</em>` : `Store ${a} holds the ${down ? 'least' : 'most'}. <em>${n0(h(a))} pieces.</em>`,
            note: `The chain has ${n0(T.held)} pieces, ${big(T.cost)} at cost. ${s ? `By stock Store ${s} is number ${o.indexOf(s) + 1} of twelve.` : `Then Store ${o[1]} with ${n0(h(o[1]))} and Store ${o[2]} with ${n0(h(o[2]))}.`}`,
            rec: { head: 'Stock by store', bars: bars(h, x => n0(h(x))).map((b, i) => ({ ...b, hot: i + 1 === a })), rows: [], total: ['Pieces on hand', n0(T.held)], act: 'stock.xlsx' }, ...file, next: ['What is not selling?', s ? `What should Store ${s} receive?` : 'What runs out first?'] }
        }
        const o = D.products.slice().sort((a, b) => held(b) * b.cost - held(a) * a.cost)
        return { say: `${n0(T.held)} pieces in stock. <em>${big(T.cost)} at cost.</em>`,
          note: `${many(o[0])} tie up the most money, ${eur(held(o[0]) * o[0].cost)}, then ${few(o[1])} with ${eur(held(o[1]) * o[1].cost)}. At this week’s sales the whole stock would last about ${(T.held / T.units).toFixed(0)} weeks.`,
          rec: { head: 'Stock · value at cost', bars: bars(q => held(q) * q.cost, q => big(held(q) * q.cost), o.slice(0, 9), q => q.name), wide: 1, rows: [], total: [`${n0(T.held)} pieces`, `${big(T.cost)} at cost`], act: 'stock.xlsx' }, ...file, next: ['Which store has the most stock?', 'What is not selling?'] }
      },

      size({ s, p, z }) {
        const zi = p.sizes.indexOf(z), k = t => p.k[zi][t - 1], w = p.w[zi], tot = sum(p.k[zi]), sold = sum(w), have = all.filter(k).sort((a, b) => k(b) - k(a)), none = all.filter(t => !k(t)), mv = moves.done.find(l => l.p === p && l.sizes.some(x => x.z === z) && (!s || l.to === s || l.from === s)), named = p.sizes.length > 1 ? `, size ${z}` : ''
        const week = Math.max(sold, sum(all.map(t => rate(p, zi, t))))
        return { say: s ? (k(s) ? `Store ${s} has ${k(s)}. <em>${p.name}${named}.</em>` : `None in Store ${s}. <em>${p.name}${named}, sold out.</em>`) : `${n0(tot)} in stock. <em>${p.name}${named}.</em>`,
          note: `${s ? (k(s) ? `It sold ${w[s - 1]} there this week. ` : `It sells ${rate(p, zi, s).toFixed(1)} a week there when it is in stock. `) : `${sold} sold this week, so about ${(tot / week).toFixed(1)} weeks are left. `}Store ${have[0]} holds the most, ${k(have[0])}.${none.length && !s ? ` Sold out in Store ${list(none)}.` : ''}${mv && !(s && mv.from === s) ? ` Store ${mv.from} can send ${mv.sizes.find(x => x.z === z).n} to Store ${mv.to}.` : ''}`,
          rec: { head: `${p.name}${named}`, bars: bars(k, t => String(k(t))).map((b, i) => ({ ...b, hot: !k(i + 1) || i + 1 === s })), rows: [], total: [`${n0(tot)} in stock`, `${sold} sold this week`], act: `${p.id}_by_store.xlsx` },
          file: `${p.id}_by_store.xlsx`, sheets: productSheet(p), how: 'Stock on hand by store for this size. The file has every size.', next: [`What should ${s ? `Store ${s} receive` : 'I move today'}?`, `Which size sells best in ${few(p)}?`] }
      },

      sizes({ p }) {
        if (!p) {
          const c = D.products.filter(q => q.sizes.length > 1), top = c.map(q => [q, q.sizes.map((z, i) => [z, sum(q.w[i])]).sort((a, b) => b[1] - a[1])[0]])
          return { say: 'It depends on the product. <em>Here is each one.</em>', note: 'Best size by pieces sold this week. Name a product to see all of its sizes.', rec: { head: 'Best size this week', rows: top.slice(0, 10).map(([q, [z, n]]) => [q.name, `size ${z}`, String(n)]), total: ['Pieces sold', 'All 12 stores'], act: 'sample_chain.xlsx' }, ...whole, next: ['Which size sells best in jeans?', 'What runs out first?'] }
        }
        const v = i => sum(p.w[i]), idx = p.sizes.map((_, i) => i), o = idx.slice().sort((a, b) => v(b) - v(a))
        if (p.sizes.length < 2) return out.product({ p })
        return { say: `Size ${p.sizes[o[0]]} sells best. <em>${v(o[0])} ${few(p)} this week.</em>`, note: `Then ${p.sizes[o[1]]} with ${v(o[1])}. Size ${p.sizes[o[o.length - 1]]} sold the fewest, ${v(o[o.length - 1])}. ${all.some(t => gone(p, t).length) ? `Some sizes are sold out in Store ${list(all.filter(t => gone(p, t).length))}, so they could have sold more.` : ''}`,
          rec: { head: `${p.name} · by size`, bars: bars(v, i => String(v(i)), idx, i => `Size ${p.sizes[i]}`).map((b, i) => ({ ...b, hot: i === o[0] })), rows: [], total: [`${n0(units(p))} sold`, `${n0(held(p))} in stock`], act: `${p.id}_by_store.xlsx` },
          file: `${p.id}_by_store.xlsx`, sheets: productSheet(p), how: 'Pieces sold this week in all twelve stores, by size.', next: [`How are the ${few(p)} doing?`, 'What runs out first?'] }
      },

      price({ s, p }) {
        if (!p) return { say: 'From €25 to €449. <em>Sixteen prices.</em>', note: 'Knitwear is on promotion in every store. Everything else sells at the price on the list, except wool coats in Stores 3 and 8.', rec: { head: 'Prices', rows: D.products.slice().sort((a, b) => b.price - a.price).slice(0, 10).map(q => [q.name, '', cash(q.price)]), total: ['Ten highest of 16', 'Full price'], act: 'sample_chain.xlsx' }, ...whole, next: ['What sells below cost?', 'Which promotion loses money?'] }
        const low = Object.keys(p.low), on = p.id === D.promo.id, v = s ? net(p, s) : p.price
        return { say: `${cash(on ? net(p, s || 1) : v)} for a ${one(p)}${s ? ` in Store ${s}` : ''}. <em>It costs ${eur(p.cost)}.</em>`,
          note: `${on ? `The full price is ${cash(p.price)}. Eleven stores sell it at −30%, Store ${promo.c} at −20%.` : low.length ? `The price is ${eur(p.price)} in ten stores. Stores ${list(low)} have it at ${eur(p.low[low[0]])}, below cost. That looks like a mistake.` : `The same in all twelve stores. Each one keeps ${cash(p.price - p.cost)}, ${pct(1 - p.cost / p.price)} of the price.`}`,
          rec: { head: `${p.name} · price`, rows: [['Full price', '', cash(p.price)], ...(on ? [['Eleven stores', '−30%', cash(p.price * 0.7)], [`Store ${promo.c}`, '−20%', cash(p.price * 0.8)]] : []), ...low.map(x => [`Store ${x}`, 'below cost', eur(p.low[x]), 1]), ['Cost', '', eur(p.cost)]], total: ['Margin at full price', pct(1 - p.cost / p.price)], act: 'sample_chain.xlsx' }, ...whole, how: 'Price and cost of every product in every store are in the sheet “Stock and sales”.', next: [`Should I discount the ${few(p)}?`, `How are the ${few(p)} doing?`] }
      },

      best({ s, p, day, low }) {
        if (p) return out.product({ s, p })
        const o = D.products.slice().sort((a, b) => (money(b, s) - money(a, s)) * (low ? -1 : 1)), t = sum(o.map(q => money(q, s))), a = o[0]
        return { say: `${many(a)} ${low ? 'brought in the least' : 'brought in the most'}. <em>${eur(money(a, s))} this week.</em>`, warn: day === null ? '' : `The sample does not split products by day, so this is the whole week, not ${FULL[day]}.`,
          note: `${n0(units(a, s))} sold${s ? ` in Store ${s}` : ' across the chain'}, ${pct(money(a, s) / t) === '0%' ? 'under 1%' : pct(money(a, s) / t)} of all sales. ${many(o[1])} come next with ${eur(money(o[1], s))}, then ${few(o[2])} with ${eur(money(o[2], s))}.`,
          rec: { head: `Sales by product${s ? ` · ${s}` : ''}`, bars: o.slice(0, 9).map((q, i) => ({ l: q.name, f: money(q, s) / money(low ? o[8] : a, s) * 0.96, v: big(money(q, s)), hot: i === 0 })), wide: 1, rows: [], total: [s ? `Store ${s}` : 'All 12 stores', big(t)], act: 'sales_by_product.xlsx' },
          file: 'sales_by_product.xlsx', sheets: productSheets, how: 'Pieces sold times the price in each store, added up by product.', next: [s ? `How is Store ${s} doing?` : 'Which stores are behind plan?', low ? 'What is not selling?' : 'What runs out first?'] }
      },

      product({ s, p, long, left }) {
        const o = all.slice().sort((a, b) => units(p, b) - units(p, a)), top = Math.max(...all.map(x => units(p, x))), n = units(p)
        const empty = all.filter(x => gone(p, x).length), move = moves.done.filter(l => l.p === p)
        if (s) {
          const mv = move.find(l => l.to === s), zs = gone(p, s)
          return { say: left ? `Store ${s} has ${held(p, s)} ${few(p)}. <em>${units(p, s)} sold this week.</em>` : `Store ${s} sold ${units(p, s)} ${few(p)}. <em>${held(p, s)} still there.</em>`, note: `${zs.length && zs[0] !== 'One size' ? `Size ${span(zs)} is sold out. ` : zs.length ? 'It is sold out. ' : 'Every size is in stock. '}${mv ? `Store ${mv.from} can send ${mv.n}. ` : ''}By sales of ${few(p)} the store is number ${o.indexOf(s) + 1} of twelve.`,
            rec: { head: `${p.name} · store ${s}`, rows: p.sizes.map((z, zi) => [z === 'One size' ? z : `Size ${z}`, `sold ${p.w[zi][s - 1]}`, `${p.k[zi][s - 1]} left`, p.k[zi][s - 1] ? 0 : 1]), total: [`${units(p, s)} sold`, `${held(p, s)} in stock`], act: `${p.id}_by_store.xlsx` },
            file: `${p.id}_by_store.xlsx`, sheets: productSheet(p), how: 'Pieces sold this week and stock on hand, size by size.', next: [mv ? `What should Store ${s} receive?` : `How is Store ${s} doing?`, `How are the ${few(p)} doing?`] }
        }
        return { say: long ? `${n0(month(p))} ${few(p)} in four weeks. <em>${n0(n)} of them this week.</em>` : left ? `${n0(held(p))} ${few(p)} in stock. <em>${n0(n)} sold this week.</em>` : `${n0(n)} ${few(p)} sold this week. <em>${n0(held(p))} still in stock.</em>`,
          note: `Store ${o[0]} sells the most, ${units(p, o[0])}. Store ${o[11]} the fewest, ${units(p, o[11])}. ${empty.length ? `Sold out: ${empty.map(x => `${span(gone(p, x)) ? `size ${span(gone(p, x))} in ` : ''}Store ${x}`).join(', ')}. ` : 'No size is sold out. '}${move.length ? `Store ${move[0].from} can send ${move[0].n}.` : `At this pace the stock lasts ${cover(p).toFixed(1)} weeks.`}`,
          rec: { head: `${p.name} · sold`, bars: all.map(x => ({ l: `Store ${x}`, f: units(p, x) / top * 0.96, v: String(units(p, x)), hot: empty.includes(x) })), rows: [], total: [`${n0(n)} sold`, `${n0(held(p))} in stock`], act: `${p.id}_by_store.xlsx` },
          file: `${p.id}_by_store.xlsx`, sheets: productSheet(p), how: 'Pieces sold this week in each store. A red bar means a size is sold out there.', next: [`What is the sell-through on ${few(p)}?`, `What is the margin on ${few(p)}?`] }
      },

      brief() {
        const g = gap(7), here = D.refunds.filter(r => !r[5] && r[0] === 7).length
        return { say: 'Four things are off. <em>Two need a decision today.</em>',
          note: `Store 7 is ${pct(-g)} behind because its jeans ran out. The knitwear discount costs more than it brings. One till in Store 7 refunds without receipts. Wool coats sell below cost in two stores. Everything else is close to plan.`,
          rec: { head: 'Findings · today 07:30', rows: [['Store 7 behind plan', 'jeans 28–30 sold out', sign(g), 1], ['Knitwear promo', '−30% earns less', `−${eur(promo.kept0 - promo.kept30)}`], ['Refunds, no receipt', 'Store 7, one cashier', String(here), 1], ['Wool coat margin', 'below cost in 2 stores', '−4%']], total: ['4 findings', '2 need a decision'], act: 'findings.xlsx' },
          file: 'findings.xlsx', sheets: () => [{ name: 'Findings', cols: [['Finding', 34], ['Figure', 14], ['Next step', 62]], rows: [['Store 7 behind plan', sign(g), 'Approve 46 pairs of jeans from Store 2'], ['Knitwear at −30% earns less a week', `−${eur(promo.kept0 - promo.kept30)}`, 'Cut the discount to 20% in 11 stores, or stop it'], ['Refunds without a receipt, Store 7', String(here), 'Ask finance to review one cashier'], ['Wool coat below cost, Stores 3 and 8', '−4%', 'Set the price back to €329']] }],
          how: 'Every store against plan, every price against cost, the promotion against full price, every refund against its receipt. These four are what stood out.', next: ['Why is Store 7 behind plan?', 'Which promotion loses money?'] }
      },

      source({ last }) {
        if (!last) return { say: 'From twelve stores and one week. <em>All of it is in one file.</em>', note: 'Ask something first, then ask how it was worked out. Or take the whole sample and check any figure on this page.', rec: holds, ...whole, next: ['What should I move today?', 'What is off this morning?'] }
        return { ...last, say: 'Here is how it adds up. <em>Every row is in the file.</em>', note: last.how || 'The figures come from the sample: sales, stock, prices, plan and refunds of twelve stores.', warn: '' }
      },
      sure() {
        return { say: 'As sure as the arithmetic. <em>Check it.</em>', note: 'Every answer here is worked out from the sample as you ask, and the file holds the rows behind it. When the data cannot answer, this page says so. Zoe does the same on yours.', rec: holds, ...whole, next: ['Show me the calculation', 'What is off this morning?'] }
      },
      about() {
        return { say: 'I read the numbers. <em>You make the decisions.</em>', note: 'Zoe reads a retail chain’s sales, stock and prices every night. It prepares transfers, finds what is off, checks promotions, answers questions in your team’s chat, builds files and reports, and watches the numbers you name. This page is a small taste of it on an invented chain.',
          rec: { head: 'Six jobs', rows: [['Transfers', 'what to move', '01'], ['Daily findings', 'what is off', '02'], ['Price and promo', 'what a discount earns', '03'], ['Ask Zoe', 'any question', '04'], ['Files and reports', 'Excel and PDF', '05'], ['Watch a metric', 'alerts', '06']], total: ['Zoe prepares', 'You decide'], act: '' }, next: ['What should I move today?', 'Do you work with SAP?', demo] }
      },
      fit() {
        return { say: 'With the system you already run. <em>It only reads.</em>', note: 'Zoe connects to your accounting, ERP or CRM system and writes nothing back. Nothing changes at the tills. Name your system in the demo request and we will tell you how the connection would work.', rec: { head: 'What it takes', rows: [['Access', 'read only', ''], ['From you', 'one person in IT', ''], ['Going live', 'about a month', '']], total: ['Nothing is replaced', 'Nothing written back'], act: '' }, next: [demo, 'Is my data safe?', 'What can you do?'] }
      },
      safe() {
        return { say: 'Zoe only reads. <em>Each team sees its own.</em>', note: 'It has read access and writes nothing into your systems. Each group sees money only for its own stores and brands. Where the data is kept and for how long belongs in the contract, so ask us in the demo. On this page the numbers are invented, and what you type is not sent anywhere.', rec: { head: 'Access', rows: [['To your systems', 'read only', ''], ['Who sees money', 'own stores and brands', ''], ['This page', 'invented data', '']], total: ['Nothing leaves', 'this page'], act: '' }, next: [demo, 'Do you work with SAP?'] }
      },
      fee() {
        return { say: 'It depends on the chain. <em>Ask us in the demo.</em>', note: 'There is no price on this site. Tell us how many stores you run and we will answer.', rec: { head: 'The demo', rows: [['Length', '', '30 min'], ['Your questions', 'and a live look', '']], total: ['Thirty minutes', 'No slides needed'], act: '' }, next: [demo, 'How long until it is live?'] }
      },
      live() {
        return { say: 'About a month. <em>From connection to the first list.</em>', note: 'Your team gives read access, names one person in IT and tells Zoe the rules of the chain in plain words.', rec: { head: 'Going live', rows: [['Read access', '', '01'], ['Your rules', 'in plain words', '02'], ['First morning list', '', '03']], total: ['About', 'one month'], act: '' }, next: [demo, 'Do you work with SAP?'] }
      },
      polite() {
        return { say: 'Any time. <em>Ask the next one.</em>', note: 'Every answer here is worked out from the same sample, so you can check one against another.', rec: holds, ...whole, next: ['What is off this morning?', 'What should I move today?'] }
      },
      consent() {
        return { say: 'Not from this page. <em>Take the file.</em>', note: 'In your team’s chat a plain yes is enough, and Zoe sends the file where it belongs. Here nothing is sent to anyone.', ...pick(out.moves({}), ['rec', 'file', 'sheets', 'how']), next: ['What if I don’t move them?', 'What should I move today?'] }
      },
      yours({ s }) {
        return { ...(s ? pick(out.plan({ s }), ['rec', 'file', 'sheets', 'how']) : pick(out.plan({}), ['rec', 'file', 'sheets', 'how'])), say: 'That one is yours. <em>One week cannot decide it.</em>', note: `${s ? `Store ${s} took ${eur(took(s))} this week, ${sign(gap(s))} against plan, and kept ${eur(storeEarned(s))} margin. ` : ''}Rent, staff and a full season are not in this sample. Zoe brings the figures. The decision stays with you.`, next: [s ? `How is Store ${s} doing?` : 'Which stores are behind plan?', 'What is off this morning?'] }
      },
      lack({ lack }) {
        const [, what, note, next] = lack
        return { say: `${what} not in this sample. <em>So no guessing.</em>`, note, rec: holds, ...whole, next }
      },
      none({ far, tongue }) {
        return { say: tongue ? 'This page reads English only. <em>Zoe answers in your language.</em>' : far ? 'There is no such store here. <em>The sample has twelve.</em>' : 'I did not get that. <em>And I will not guess.</em>',
          note: 'This page knows one invented chain: twelve stores, sixteen products, one week of sales, stock, prices, plan, one promotion and the refunds. Try one of these.',
          rec: holds, ...whole, next: ['What is off this morning?', 'What can you do?'] }
      }
    }
    out.worst = e => out.best({ ...e, low: 1 })
    out.report = e => ({ ...(e.p ? out.product(e) : e.s ? out.plan(e) : out.sales({ ...e, day: null })), warn: e.pdf ? 'This page makes Excel files only. Zoe itself sends PDF too.' : '' })

    function pick(o, keys) {
      return Object.fromEntries(keys.map(k => [k, o[k]]))
    }
    function lostJeans() {
      const j = P.jeans
      return sum(['28', '29', '30'].map(z => rate(j, j.sizes.indexOf(z), 7) / 7)) * 4 * j.price
    }
    function productSheet(p) {
      return () => [{ name: p.name, cols: [['Store', 11], ['Size', 9], ['Sold this week', 16, 'n'], ['Sold in 4 weeks', 16, 'n'], ['In stock', 11, 'n']], sum: [2, 3, 4], rows: all.flatMap(s => p.sizes.map((z, zi) => [`Store ${s}`, z, p.w[zi][s - 1], p.m[zi][s - 1], p.k[zi][s - 1]])) }]
    }
    function storeSheets() {
      return [{ name: 'Sales by store', cols: [['Store', 11], ['Sales', 12, 'e'], ['Plan', 12, 'e'], ['Against plan', 14, 'p'], ...DAYS.map(d => [d, 10, 'e'])], sum: [1, 2, 4, 5, 6, 7, 8, 9, 10], rows: all.map(s => [`Store ${s}`, took(s), plan(s), +gap(s).toFixed(4), ...D.stores[s - 1].days]) }]
    }
    function marginSheets() {
      const line = (name, m, e) => [name, Math.round(m), Math.round(e), +(e / m).toFixed(4)]
      return [{ name: 'Margin by product', cols: [['Product', 20], ['Sales', 12, 'e'], ['Margin', 12, 'e'], ['Margin %', 11, 'p']], sum: [1, 2], rows: D.products.slice().sort((a, b) => earned(b) - earned(a)).map(q => line(q.name, money(q), earned(q))) },
        { name: 'Margin by store', cols: [['Store', 11], ['Sales', 12, 'e'], ['Margin', 12, 'e'], ['Margin %', 11, 'p']], sum: [1, 2], rows: all.map(s => line(`Store ${s}`, storeMoney(s), storeEarned(s))) },
        { name: 'Below cost', cols: [['Store', 11], ['Product', 20], ['Price', 11, 'c'], ['Cost', 11, 'c'], ['Normal price', 14, 'c']], rows: D.products.flatMap(q => Object.keys(q.low).map(s => [`Store ${s}`, q.name, q.low[s], q.cost, q.price])) }]
    }
    function productSheets() {
      return [{ name: 'Sales by product', cols: [['Product', 20], ['Sold', 10, 'n'], ['Sales', 12, 'e'], ['Margin', 12, 'e'], ['In stock', 11, 'n'], ...all.map(s => [`Store ${s}`, 10, 'n'])], sum: [1, 2, 3, 4], rows: D.products.slice().sort((a, b) => money(b) - money(a)).map(p => [p.name, units(p), Math.round(money(p)), Math.round(earned(p)), held(p), ...all.map(s => units(p, s))]) }]
    }
    function promoSheets() {
      const { c, p, before, after, mild, kept0, kept30, kept20 } = promo
      return [{ name: 'Discount change', cols: [['Store', 11], ['Product', 20], ['Discount now', 14, 'p'], ['New discount', 14, 'p'], ['Price now', 11, 'c'], ['New price', 11, 'c'], ['Sold before promo', 18, 'n'], ['Sold in promo', 15, 'n'], ['Cost of the last 10 points', 26, 'e']], sum: [6, 7, 8],
        rows: all.filter(s => s !== c).map(s => [`Store ${s}`, p.name, 0.3, 0.2, p.price * 0.7, p.price * 0.8, D.promo.before[s - 1], D.promo.after[s - 1], D.promo.after[s - 1] * p.price * 0.1]) },
      { name: 'Margin kept', cols: [['11 stores, one week', 26], ['Pieces', 10, 'n'], ['Margin per piece', 17, 'c'], ['Margin kept', 14, 'e']], rows: [['Full price, before', before, p.price - p.cost, Math.round(kept0)], ['At −30%', after, p.price * 0.7 - p.cost, Math.round(kept30)], [`At −20%, at the rate of Store ${c}`, Math.round(before * mild), p.price * 0.8 - p.cost, Math.round(kept20)]] }]
    }
    function refundSheets() {
      const cols = [['Time', 13], ['Store', 11], ['Cashier', 11], ['Product', 20], ['Units', 9, 'n'], ['Value', 11, 'e'], ['Receipt', 11]]
      return [{ name: 'To review', cols, sum: [4, 5], rows: D.refunds.filter(r => !r[5] && r[0] === 7).map(refundRow) }, { name: 'All refunds', cols, sum: [4, 5], rows: D.refunds.map(refundRow) }]
    }
    function refundRow(r) {
      return [r[6], `Store ${r[0]}`, r[1], P[r[2]].name, r[3], r[4], r[5] ? 'yes' : 'no']
    }
    function dataSheets() {
      return [{ name: 'Stock and sales', cols: [['Store', 11], ['Product', 20], ['Size', 9], ['Price', 11, 'c'], ['Cost', 11, 'c'], ['Sold this week', 16, 'n'], ['Sold in 4 weeks', 16, 'n'], ['Days in stock', 14, 'n'], ['In stock', 11, 'n']], sum: [5, 6, 8],
        rows: D.products.flatMap(p => all.flatMap(s => p.sizes.map((z, zi) => [`Store ${s}`, p.name, z, net(p, s), p.cost, p.w[zi][s - 1], p.m[zi][s - 1], in4(p, zi, s), p.k[zi][s - 1]]))) }, ...storeSheets(), ...refundSheets().slice(1)]
    }

    const read = text => {
      let t = text.toLowerCase().replace(/[’']/g, "'").replace(/[^a-z0-9' -]/g, ' ').replace(/\s+/g, ' ').trim().split(' ').map(near).join(' ')
      t = ` ${t} `.replace(/ stroe /g, ' store ').replace(/ stor /g, ' store ')
      WORDS.forEach((w, i) => { t = t.replace(new RegExp(`\\b(stores?|shops?) ${w}\\b`), `$1 ${i + 1}`) })
      const nums = [...t.matchAll(/\b(?:stores?|shops?) ?(?:number |no )?(\d+)(?:(?: ?(?:and|vs|versus|or|to|with|against) ?| )(?:stores? |shops? )?(\d+)\b)?/g)].flatMap(m => [m[1], m[2]]).filter(Boolean).map(Number)
      const hit = NAMES.find(([, re]) => re.test(t)), p = hit ? P[hit[0]] : null
      if (!p && nums.length && /\bcompare\b|\bvs\b|versus|between/.test(t)) nums.push(...(t.match(/\b\d+\b/g) || []).map(Number))
      const stores = [...new Set(nums)]
      const say = t.match(/\bsize ?(\d+|xs|s|m|l|xl)\b/), caps = text.match(/\b(XS|S|M|L|XL)\b/)
      const z = p ? p.sizes.find(x => (say && say[1].toUpperCase() === x) || (caps && caps[1] === x) || (/^\d+$/.test(x) && !stores.includes(+x) && new RegExp(`\\b${x}\\b`).test(t))) : null
      const only = t.match(/\b(?:send|move|only|transfer|ship|just)\b[a-z ]*?\b(\d+)\b/), n = only && !stores.includes(+only[1]) && +only[1] !== +z ? +only[1] : 0
      const day = FULL.findIndex(d => new RegExp(`\\b${d.toLowerCase()}\\b`).test(t))
      const kinds = INTENTS.filter(([, re]) => re.test(t)).map(([k]) => k)
      const loose = t.trim().split(' ').filter(w => /^[a-z-]{4,}$/.test(w) && !SKIP.has(w) && !FULL.some(d => d.toLowerCase() === w) && !/^\d+$/.test(w) && !VOCAB.includes(w) && !KNOWN.some(re => re.test(` ${w} `)))
      return { t, stores, s: stores[0] || 0, two: stores[1] || 0, p, z: z || null, n, day: day < 0 ? null : day, kinds, loose, lack: LACKS.find(([re]) => re.test(t)),
        side: /\bahead|\bbeat|above plan|over plan/.test(t) ? 'ahead' : /\bbehind|\bbelow plan|under plan|missed?\b/.test(t) ? 'behind' : '', shops: /\b(stores?|shops?)\b/.test(t),
        rank: /\b(best|top|most|highest|worst|least|lowest|weakest|bottom)\b/.test(t), down: /\b(worst|least|lowest|weakest|bottom)\b/.test(t), low: /below cost|under cost|cheap|wrong|(lose|loses|losing) money/.test(t), long: /\bmonth|four weeks|4 weeks/.test(t), count: /how many|how much|\brate\b|\btotal\b/.test(t), pdf: /\bpdf\b/.test(t),
        already: /\b(ran|sold|are|is) out\b|\bmissing\b|\bbroken\b|\balready\b|out of stock/.test(t), pieces: /\bunits\b|\bpieces\b|\bitems\b|how many/.test(t),
        dir: /\breceive|\bneeds?\b|\bget\b/.test(t) ? 'to' : /\bstores? \d+ (can |should |could |must )?(send|spare|give)|from store \d+$/.test(t.trim()) ? 'from' : '' }
    }

    const route = q => {
      if (!q.p && q.loose.length && /\b(do|did) (you|we|i|they) (sell|have|stock|carry)\b/.test(q.t) && !/\b(stock|sales|units|sizes?|stores?)\b.*\?*$/.test(q.t.replace(/^.*?(sell|have|stock|carry)\b/, ''))) return 'none'
      const has = k => q.kinds.includes(k), k = q.kinds[0], meta = ['source', 'sure', 'safe', 'fit', 'fee', 'live', 'about', 'consent', 'watch', 'yours', 'wait', 'stockouts']
      if (meta.includes(k)) return k
      if (q.lack && !(has('refunds') && /cashier/.test(q.t))) return 'lack'
      if (q.two && !has('moves')) return 'compare'
      if (k === 'cut' && /\b(promo\w*|campaign)\b/.test(q.t)) return 'promo'
      if (has('margin') && q.shops && !q.s && q.rank) return 'margin'
      if (has('stock') && q.rank && !q.p) return 'stock'
      if ((k === 'best' || k === 'worst') && q.shops && !q.s && !q.p) return 'plan'
      if (k === 'out' && q.side && !q.p) return 'plan'
      if (k === 'sizes' && has('out')) return 'out'
      if (k === 'slow' && q.p) return 'product'
      if (k === 'brief' && q.s) return 'plan'
      if (k === 'brief' && has('margin')) return 'margin'
      if ((k === 'sales' || k === 'plan') && has('plan') && (q.side || /\bplan\b|target/.test(q.t))) return q.p ? 'product' : 'plan'
      if (k === 'plan' && q.day !== null) return 'sales'
      if (k === 'plan' && q.p) return 'product'
      if (k) return k
      return q.p ? (q.z ? 'size' : 'product') : q.s ? 'plan' : q.day !== null ? 'sales' : 'none'
    }

    let last = null
    const answer = text => {
      if (/[^\u0000-\u024f\u2000-\u20cf]/.test(text) || /\b(ventas|tienda|cu[aá]nto|heute|filiale|umsatz|vendite|negozio|magasin|ventes|combien|welche|qu[eé])\b/i.test(text)) return { kind: 'none', ...out.none({ tongue: 1 }) }
      const parts = text.split(/\?|;|\band (?=what|which|how|why|where|who|is|are|should)/i).map(x => x.trim()).filter(Boolean)
      let q = read(parts[0])
      if (q.stores.some(s => s < 1 || s > 12)) return { kind: 'none', ...out.none({ far: 1 }) }
      let kind = route(q)
      const follow = /^ (and|what about|how about|same for|also|for) /.test(q.t), bare = q.t.trim().split(' ').length < 5
      if (last && /^ (and |but )?why( is (that|this|it))? $/.test(q.t)) {
        kind = last.kind === 'plan' && !last.q.s ? 'plan' : 'source'
        q = { ...q, s: 7, side: '' }
      } else if (last && follow && bare && q.day !== null && !q.kinds.length) {
        kind = 'sales'
        q = { ...q, s: q.s || (['plan', 'sales'].includes(last.kind) ? last.q.s : 0) }
      } else if (last && follow && bare && (q.s || q.p || q.day !== null) && (!q.kinds.length || kind === 'product' || kind === 'plan')) {
        kind = last.kind === 'compare' ? kind : last.kind
        q = { ...last.q, two: 0, z: null, n: 0, ...Object.fromEntries(['s', 'p', 'day', 'z'].filter(k => q[k]).map(k => [k, q[k]])), kinds: last.q.kinds, loose: [], lack: last.q.lack }
      }
      if (kind === 'none' && /^ (thanks|thank you|thx|ok|okay|great|cool|nice|good|perfect)\b/.test(q.t)) kind = 'polite'
      if (kind === 'none' && /^ (hi|hello|hey|good (morning|afternoon|evening))\b/.test(q.t)) kind = 'brief'
      if (q.side === '' && kind === 'plan' && q.rank && !q.s) q.side = q.down ? 'behind' : 'ahead'
      if (kind === 'plan' && q.p) kind = 'product'
      if (kind === 'promo') q.only1 = /\b(most|best)\b/.test(q.t)
      let a
      if (kind === 'watch') {
        const rest = { ...q, kinds: q.kinds.filter(x => x !== 'watch') }, inner = route(rest), b = inner === 'none' || inner === 'lack' ? out.brief() : out[inner](rest)
        a = { ...b, warn: `Zoe would keep this ${/\bevery\b/.test(q.t) ? 'schedule' : 'watch'} for your team and write on its own. This page cannot send anything, so here is where it stands now.` }
      } else a = out[kind]({ ...q, last: last && last.a })
      const prefix = [a.warn, !a.warn && q.loose.length && LABEL[kind] ? `I read this as ${LABEL[kind]}.` : ''].filter(Boolean).join(' ')
      const more = parts[1] && parts[1].split(' ').length > 1 && route(read(parts[1])) !== 'none' ? cap(parts[1]) + '?' : ''
      const done = { ...a, note: [prefix, a.note, more ? 'You asked two things. The second is below.' : ''].filter(Boolean).join(' '), next: more ? [more, ...a.next.slice(0, 1)] : a.next }
      if (!['source', 'sure', 'safe', 'fit', 'fee', 'live', 'about', 'none', 'lack', 'polite'].includes(kind)) last = { kind, q, a }
      return { kind, ...done }
    }

    const facts = () => ({
      moves: moves.done.map(l => ({ product: l.p.name, id: l.p.id, sizes: span(l.sizes.map(x => x.z)), from: l.from, to: l.to, n: l.n, worth: l.worth, weeks: l.weeks, sells: sum(l.sizes.map(x => x.sells)) })),
      units: moves.n, stores: moves.stores, worth: moves.worth, gap7: gap(7), lift: promo.lift, cost: promo.cost, less: promo.kept0 - promo.kept30,
      refunds: D.refunds.filter(r => !r[5] && r[0] === 7).length, refunded: sum(D.refunds.filter(r => !r[5] && r[0] === 7).map(r => r[4])),
      jeans: through(P.jeans), jeansGot: P.jeans.got, jeansLeft: held(P.jeans), sneaker: cover(P.white), margin4: storeEarned(4) / storeMoney(4), coat: P.coat.low[3] / P.coat.cost - 1
    })
    return { answer, facts, kinds: out, moveFile: () => out.moves({ s: 4, p: P.linen }), dataSheets, totals: moves }
  }

  window.zoeBrain = make
})()
