import type { PolicyModel } from './policy'
import { readTokens } from './tokens'

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/**
 * Builds a Word-compatible HTML document (.doc) from the policy model and downloads it.
 * Word opens it as an editable document with the same sections, tables and signature block.
 * Colours are read from the token block at runtime, so the export stays on the page's palette.
 */
export function downloadPolicyDoc(m: PolicyModel) {
  const c = readTokens({
    font: '--font-document',
    ink: '--color-ink',
    ink2: '--color-ink-2',
    muted: '--color-muted',
    rule: '--color-rule-strong',
    wash: '--color-paper-2',
    green: '--color-risk-minimal',
    greenBg: '--color-risk-minimal-bg',
    yellow: '--color-risk-limited',
    yellowBg: '--color-risk-limited-bg',
    red: '--color-risk-unacceptable',
    redBg: '--color-risk-unacceptable-bg',
  })
  const level = {
    green: `color:${c.green};background:${c.greenBg};`,
    yellow: `color:${c.yellow};background:${c.yellowBg};`,
    red: `color:${c.red};background:${c.redBg};`,
  }
  const steward = m.stewardName ? `${esc(m.stewardName)} (${esc(m.stewardTitle)})` : `................................ (${esc(m.stewardTitle)})`
  const list = (tag: 'ol' | 'ul', items: string[]) => `<${tag}>${items.map((i) => `<li>${esc(i)}</li>`).join('')}</${tag}>`

  const body = `
<table class="ctl">
  <tr><th>บริษัท</th><td colspan="3">${esc(m.company)}</td></tr>
  <tr><th>เลขที่เอกสาร</th><td>${m.docNo}</td><th>ฉบับที่ (Version)</th><td>${m.version}</td></tr>
  <tr><th>วันที่มีผลบังคับใช้</th><td>${m.effective}</td><th>ทบทวนครั้งถัดไป</th><td>${m.review}</td></tr>
  <tr><th>ผู้ดูแลนโยบาย</th><td colspan="3">${steward}</td></tr>
  ${m.assessment ? `<tr><th>อ้างอิงผลประเมิน</th><td colspan="3">${esc(m.assessment)}</td></tr>` : ''}
</table>
<p class="co">${esc(m.company)}</p>
<h1>นโยบายการใช้งานปัญญาประดิษฐ์ภายในองค์กร</h1>
<p class="sub">AI Acceptable Use Policy</p>
<h2>1. วัตถุประสงค์</h2>
<p>นโยบายนี้กำหนดหลักเกณฑ์การใช้เครื่องมือปัญญาประดิษฐ์ (AI) ในการปฏิบัติงานของ${esc(m.company)} เพื่อคุ้มครองข้อมูลส่วนบุคคลของลูกค้าและพนักงานตาม พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562 ป้องกันการละเมิดลิขสิทธิ์ และให้ผลงานที่ส่งถึงลูกค้ามีผู้รับผิดชอบเสมอ</p>
<h2>2. ขอบเขตการบังคับใช้</h2>
<p>ใช้กับพนักงาน ผู้บริหาร พนักงานสัญญาจ้าง และผู้รับจ้างภายนอกทุกคนที่ใช้ AI กับงาน ข้อมูล หรือระบบของบริษัท ไม่ว่าจะใช้ผ่านอุปกรณ์ของบริษัทหรืออุปกรณ์ส่วนตัว</p>
<h2>3. เครื่องมือ AI ที่ได้รับอนุญาต</h2>
${
  m.tools.length
    ? `${list('ul', m.tools.map((t) => `${t} (ผ่านบัญชีที่บริษัทจัดให้เท่านั้น)`))}<p>เครื่องมืออื่นนอกรายการนี้ต้องได้รับอนุมัติจากผู้ดูแลนโยบายเป็นลายลักษณ์อักษรก่อนใช้งาน</p>`
    : '<p>ยังไม่มีเครื่องมือที่ได้รับอนุมัติ การใช้ AI ทุกชนิดต้องได้รับอนุมัติจากผู้ดูแลนโยบายเป็นรายกรณี</p>'
}
<h2>4. การจัดชั้นข้อมูลแบบสัญญาณไฟจราจร</h2>
<table>
  <tr><th>ระดับข้อมูล</th><th>ตัวอย่าง</th><th>ข้อกำหนดการใช้กับ AI</th></tr>
  ${m.dataClasses.map((d) => `<tr><td style="${level[d.level]}font-weight:bold;">${d.name}</td><td>${d.examples}</td><td>${d.rule}</td></tr>`).join('')}
</table>
<h2>5. สิ่งที่ต้องปฏิบัติ (Do's)</h2>
${list('ol', m.dos)}
<h2>6. สิ่งที่ห้ามปฏิบัติ (Don'ts)</h2>
${list('ol', m.donts)}
<h2>7. การรายงานเหตุและการฝ่าฝืน</h2>
<p>เมื่อพบหรือสงสัยว่าข้อมูลส่วนบุคคลรั่วไหลผ่านเครื่องมือ AI ให้แจ้งผู้ดูแลนโยบายทันที บริษัทจะประเมินเหตุและแจ้งสำนักงานคณะกรรมการคุ้มครองข้อมูลส่วนบุคคลภายใน 72 ชั่วโมงเมื่อเข้าเงื่อนไขตามกฎหมาย การฝ่าฝืนนโยบายนี้ถือเป็นการฝ่าฝืนระเบียบข้อบังคับเกี่ยวกับการทำงาน และอาจถูกพิจารณาโทษทางวินัย</p>
<h2>8. การรับทราบนโยบาย</h2>
<p>ข้าพเจ้าได้อ่านและเข้าใจนโยบายการใช้งานปัญญาประดิษฐ์ภายในองค์กรฉบับนี้แล้ว และยินยอมปฏิบัติตามทุกประการ</p>
<table class="sign">
  <tr><td>ลงชื่อ ......................................................<br>(......................................................)<br>พนักงาน<br>วันที่ ........................................</td>
  <td>ลงชื่อ ......................................................<br>(......................................................)<br>ผู้ดูแลนโยบาย<br>วันที่ ........................................</td></tr>
</table>
<p class="note">ร่างเอกสารนี้จัดทำโดย AI Governance Toolkit จากผลประเมินเบื้องต้น ควรให้ที่ปรึกษากฎหมายตรวจทานก่อนประกาศใช้</p>`

  const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
<head><meta charset="utf-8"><title>AI Acceptable Use Policy</title>
<!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View><w:Zoom>100</w:Zoom></w:WordDocument></xml><![endif]-->
<style>
@page WordSection1 { size: 21cm 29.7cm; margin: 2cm 2cm 2cm 2cm; }
div.WordSection1 { page: WordSection1; }
body { font-family: ${c.font}; font-size: 11pt; line-height: 1.6; color: ${c.ink}; }
h1 { font-size: 18pt; margin: 4pt 0 0; color: ${c.ink}; }
h2 { font-size: 12.5pt; margin: 16pt 0 4pt; color: ${c.ink}; }
p.co { margin: 18pt 0 0; color: ${c.ink2}; }
p.sub { margin: 0 0 6pt; font-size: 12pt; color: ${c.ink2}; border-bottom: 1.5pt solid ${c.ink}; padding-bottom: 6pt; }
p.note { margin-top: 18pt; font-size: 9pt; color: ${c.muted}; }
table { width: 100%; border-collapse: collapse; }
th, td { border: 1px solid ${c.rule}; padding: 5pt 7pt; text-align: left; vertical-align: top; font-size: 10pt; }
th { background: ${c.wash}; }
table.ctl th { width: 22%; }
table.sign td { border: none; padding-top: 30pt; line-height: 2; }
</style></head>
<body><div class="WordSection1">${body}</div></body></html>`

  const blob = new Blob(['﻿', html], { type: 'application/msword' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `AI-Acceptable-Use-Policy-${m.docNo}.doc`
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
