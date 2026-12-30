// Kichik .xlsx yozuvchi: siqilmagan zip, tashqi kutubxonasiz.
const B = s => new TextEncoder().encode(s);
const JADVAL = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ n >>> 1 : n >>> 1; return n >>> 0; });
function crc(b) { let c = ~0; for (let i = 0; i < b.length; i++) c = JADVAL[(c ^ b[i]) & 255] ^ c >>> 8; return ~c >>> 0; }
function zip(fayllar) {
  const qism = [], royxat = []; let joy = 0;
  for (const [nom, matn] of fayllar) {
    const n = B(nom), d = B(matn), umumiy = new DataView(new ArrayBuffer(26));
    [[0, 20], [2, 0x800], [4, 0], [6, 0], [8, 0x21]].forEach(([o, v]) => umumiy.setUint16(o, v, true));
    umumiy.setUint32(10, crc(d), true); umumiy.setUint32(14, d.length, true); umumiy.setUint32(18, d.length, true); umumiy.setUint16(22, n.length, true);
    const u = new Uint8Array(umumiy.buffer), oxir = new DataView(new ArrayBuffer(14));
    oxir.setUint32(10, joy, true);
    qism.push(B('PK\x03\x04'), u, n, d); royxat.push(B('PK\x01\x02'), Uint8Array.of(20, 0), u, new Uint8Array(oxir.buffer), n);
    joy += 30 + n.length + d.length;
  }
  const hajm = royxat.reduce((a, x) => a + x.length, 0), tugash = new DataView(new ArrayBuffer(18));
  tugash.setUint16(4, fayllar.length, true); tugash.setUint16(6, fayllar.length, true); tugash.setUint32(8, hajm, true); tugash.setUint32(12, joy, true);
  return new Blob([...qism, ...royxat, B('PK\x05\x06'), new Uint8Array(tugash.buffer)], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
const esc = s => String(s).replace(/[^\t\n\r\x20-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu, '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const harf = i => String.fromCharCode(65 + i);
const katak = (v, i, q) => {
  const r = `r="${harf(i)}${q}"`;
  if (v === null || v === undefined || v === '') return '';
  if (v?.usd !== undefined) return `<c ${r} s="4"><v>${v.usd}</v></c>`;
  if (typeof v === 'number') return `<c ${r} s="2"><v>${v}</v></c>`;
  if (/^\d{4}-\d\d-\d\d$/.test(v)) return `<c ${r} s="1"><v>${Date.parse(v) / 864e5 + 25569}</v></c>`;
  return `<c ${r} t="inlineStr"${q === 1 ? ' s="3"' : ''}><is><t xml:space="preserve">${esc(v)}</t></is></c>`;
};
/** varaqlar: [{nom, eni: [..], qatorlar: [[..]]}]; birinchi qator - sarlavha */
export function excel(varaqlar) {
  const X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', S = 'http://schemas.openxmlformats.org/', M = `xmlns="${S}spreadsheetml/2006/main"`, T = 'application/vnd.openxmlformats-officedocument.spreadsheetml.', R = `${S}officeDocument/2006/relationships`;
  return zip([
    ['[Content_Types].xml', `${X}<Types xmlns="${S}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${T}sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${T}styles+xml"/>${varaqlar.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="${T}worksheet+xml"/>`).join('')}</Types>`],
    ['_rels/.rels', `${X}<Relationships xmlns="${S}package/2006/relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml', `${X}<workbook ${M} xmlns:r="${R}"><sheets>${varaqlar.map((v, i) => `<sheet name="${esc(v.nom)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`],
    ['xl/_rels/workbook.xml.rels', `${X}<Relationships xmlns="${S}package/2006/relationships">${varaqlar.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${R}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${varaqlar.length + 1}" Type="${R}/styles" Target="styles.xml"/></Relationships>`],
    ['xl/styles.xml', `${X}<styleSheet ${M}><numFmts count="2"><numFmt numFmtId="164" formatCode="dd\\.mm\\.yyyy"/><numFmt numFmtId="165" formatCode="[$$-409]#,##0.00"/></numFmts><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="5"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="3" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="165" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs></styleSheet>`],
    ...varaqlar.map((v, i) => [`xl/worksheets/sheet${i + 1}.xml`, `${X}<worksheet ${M}><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${v.eni.map((w, j) => `<col min="${j + 1}" max="${j + 1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${v.qatorlar.map((q, j) => `<row r="${j + 1}">${q.map((x, k) => katak(x, k, j + 1)).join('')}</row>`).join('')}</sheetData></worksheet>`]),
  ]);
}
