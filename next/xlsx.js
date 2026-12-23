(() => {
  const enc = new TextEncoder()
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
  const HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
  const MAIN = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'
  const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'
  const PKG = 'http://schemas.openxmlformats.org/package/2006/relationships'
  const STYLE = { s: [0, 5], n: [2, 7], e: [3, 6], c: [4, 4], p: [8, 8], d: [9, 9] }
  const TABLE = Uint32Array.from({ length: 256 }, (_, n) => {
    for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1
    return n >>> 0
  })
  const crc = b => {
    let c = 0xffffffff
    for (let i = 0; i < b.length; i++) c = TABLE[(c ^ b[i]) & 255] ^ (c >>> 8)
    return (c ^ 0xffffffff) >>> 0
  }
  const col = i => (i > 25 ? String.fromCharCode(64 + Math.floor(i / 26)) : '') + String.fromCharCode(65 + i % 26)

  function sheet(s) {
    const last = s.rows.length + 1
    const cell = (v, i, r, t, bold) => {
      const at = `r="${col(i)}${r}"`
      if (v === null || v === undefined || v === '') return ''
      if (typeof v === 'object') return `<c ${at} s="${STYLE[t][1]}"><f>${v.f}</f><v>${v.v}</v></c>`
      if (typeof v === 'number') return `<c ${at} s="${STYLE[t][bold ? 1 : 0]}"><v>${v}</v></c>`
      return `<c ${at} s="${bold ? 5 : 0}" t="inlineStr"><is><t>${esc(v)}</t></is></c>`
    }
    const rows = s.rows.map((row, k) => `<row r="${k + 2}">${row.map((v, i) => cell(v, i, k + 2, s.cols[i][2] || 's')).join('')}</row>`)
    if (s.sum) {
      rows.push(`<row r="${last + 1}">${s.cols.map((c, i) => {
        if (i === 0) return cell('Total', 0, last + 1, 's', true)
        if (!s.sum.includes(i)) return ''
        return cell({ f: `SUM(${col(i)}2:${col(i)}${last})`, v: s.rows.reduce((a, r) => a + r[i], 0) }, i, last + 1, c[2])
      }).join('')}</row>`)
    }
    return `${HEAD}<worksheet xmlns="${MAIN}"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>`
      + `<cols>${s.cols.map((c, i) => `<col min="${i + 1}" max="${i + 1}" width="${c[1]}" customWidth="1"/>`).join('')}</cols>`
      + `<sheetData><row r="1" ht="20" customHeight="1">${s.cols.map((c, i) => `<c r="${col(i)}1" s="1" t="inlineStr"><is><t>${esc(c[0])}</t></is></c>`).join('')}</row>${rows.join('')}</sheetData>`
      + `<autoFilter ref="A1:${col(s.cols.length - 1)}${last}"/></worksheet>`
  }

  const styles = `${HEAD}<styleSheet xmlns="${MAIN}"><numFmts count="3"><numFmt numFmtId="164" formatCode="&quot;€&quot;#,##0"/><numFmt numFmtId="165" formatCode="&quot;€&quot;#,##0.00"/><numFmt numFmtId="166" formatCode="0.0"/></numFmts>`
    + '<fonts count="3"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFF1ECE1"/><name val="Calibri"/></font></fonts>'
    + '<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF0C0C0B"/></patternFill></fill></fills>'
    + '<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left/><right/><top style="thin"><color rgb="FF0C0C0B"/></top><bottom/><diagonal/></border></borders>'
    + '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="10">'
    + [[0, 0, 0, 0], [0, 2, 2, 0], [3, 0, 0, 0], [164, 0, 0, 0], [165, 0, 0, 0], [0, 1, 0, 1], [164, 1, 0, 1], [3, 1, 0, 1], [9, 0, 0, 0], [166, 0, 0, 0]]
      .map(x => `<xf numFmtId="${x[0]}" fontId="${x[1]}" fillId="${x[2]}" borderId="${x[3]}" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1"/>`).join('')
    + '</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>'

  function zip(files) {
    const parts = [], dir = []
    let at = 0
    const head = (sig, n, b, extra) => {
      const v = new DataView(new ArrayBuffer(extra ? 46 : 30)), o = extra ? 2 : 0
      v.setUint32(0, sig, true)
      if (extra) v.setUint16(4, 20, true)
      v.setUint16(4 + o, 20, true)
      v.setUint16(6 + o, 0x800, true)
      v.setUint16(12 + o, 0x5c00 | 11 << 5, true)
      v.setUint32(14 + o, crc(b), true)
      v.setUint32(18 + o, b.length, true)
      v.setUint32(22 + o, b.length, true)
      v.setUint16(26 + o, n.length, true)
      if (extra) v.setUint32(42, at, true)
      return new Uint8Array(v.buffer)
    }
    files.forEach(([name, text]) => {
      const n = enc.encode(name), b = enc.encode(text)
      dir.push(head(0x02014b50, n, b, true), n)
      const h = head(0x04034b50, n, b, false)
      parts.push(h, n, b)
      at += h.length + n.length + b.length
    })
    const end = new DataView(new ArrayBuffer(22))
    end.setUint32(0, 0x06054b50, true)
    end.setUint16(8, files.length, true)
    end.setUint16(10, files.length, true)
    end.setUint32(12, dir.reduce((a, b) => a + b.length, 0), true)
    end.setUint32(16, at, true)
    return new Blob([...parts, ...dir, new Uint8Array(end.buffer)], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
  }

  window.zoeXlsx = sheets => zip([
    ['[Content_Types].xml', `${HEAD}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((s, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`],
    ['_rels/.rels', `${HEAD}<Relationships xmlns="${PKG}"><Relationship Id="rId1" Type="${REL}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml', `${HEAD}<workbook xmlns="${MAIN}" xmlns:r="${REL}"><sheets>${sheets.map((s, i) => `<sheet name="${esc(s.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`],
    ['xl/_rels/workbook.xml.rels', `${HEAD}<Relationships xmlns="${PKG}">${sheets.map((s, i) => `<Relationship Id="rId${i + 1}" Type="${REL}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${sheets.length + 1}" Type="${REL}/styles" Target="styles.xml"/></Relationships>`],
    ['xl/styles.xml', styles],
    ...sheets.map((s, i) => [`xl/worksheets/sheet${i + 1}.xml`, sheet(s)])
  ])
})()
