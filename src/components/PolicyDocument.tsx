import { forwardRef } from 'react'
import type { PolicyModel } from '../lib/policy'

const LEVEL_CLASS = {
  green: 'text-low bg-low-bg',
  yellow: 'text-mid bg-mid-bg',
  red: 'text-crit bg-crit-bg',
} as const

/** The A4 sheet. Everything in it comes from the policy model, so preview, print and Word agree. */
export const PolicyDocument = forwardRef<HTMLElement, { model: PolicyModel }>(function PolicyDocument({ model: m }, ref) {
  const steward = m.stewardName ? `${m.stewardName} (${m.stewardTitle})` : null
  return (
    <article ref={ref} className="a4" aria-label="ตัวอย่างเอกสารนโยบาย">
      <table className="keep text-[9pt]">
        <tbody>
          <tr>
            <th scope="row" className="w-[22%]">บริษัท</th>
            <td colSpan={3}>{m.company}</td>
          </tr>
          <tr>
            <th scope="row">เลขที่เอกสาร</th>
            <td className="num">{m.docNo}</td>
            <th scope="row" className="w-[22%]">ฉบับที่ (Version)</th>
            <td className="num">{m.version}</td>
          </tr>
          <tr>
            <th scope="row">วันที่มีผลบังคับใช้</th>
            <td>{m.effective}</td>
            <th scope="row">ทบทวนครั้งถัดไป</th>
            <td>{m.review}</td>
          </tr>
          <tr>
            <th scope="row">ผู้ดูแลนโยบาย</th>
            <td colSpan={3}>{steward ?? <><span className="fill">ยังไม่ระบุชื่อ</span> ({m.stewardTitle})</>}</td>
          </tr>
          {m.assessment && (
            <tr>
              <th scope="row">อ้างอิงผลประเมิน</th>
              <td colSpan={3}>{m.assessment}</td>
            </tr>
          )}
        </tbody>
      </table>

      <header className="mt-[9mm] border-b-2 border-forest pb-[4mm]">
        <p className="text-[10pt] text-slate">{m.company}</p>
        <h1 className="mt-[1mm]">นโยบายการใช้งานปัญญาประดิษฐ์ภายในองค์กร</h1>
        <p className="text-[12pt] font-medium text-slate">AI Acceptable Use Policy</p>
      </header>

      <h2>1. วัตถุประสงค์</h2>
      <p>
        นโยบายนี้กำหนดหลักเกณฑ์การใช้เครื่องมือปัญญาประดิษฐ์ (AI) ในการปฏิบัติงานของ{m.company} เพื่อคุ้มครองข้อมูลส่วนบุคคลของลูกค้าและพนักงานตาม
        พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562 ป้องกันการละเมิดลิขสิทธิ์ และให้ผลงานที่ส่งถึงลูกค้ามีผู้รับผิดชอบเสมอ
      </p>

      <h2>2. ขอบเขตการบังคับใช้</h2>
      <p>ใช้กับพนักงาน ผู้บริหาร พนักงานสัญญาจ้าง และผู้รับจ้างภายนอกทุกคนที่ใช้ AI กับงาน ข้อมูล หรือระบบของบริษัท ไม่ว่าจะใช้ผ่านอุปกรณ์ของบริษัทหรืออุปกรณ์ส่วนตัว</p>

      <h2>3. เครื่องมือ AI ที่ได้รับอนุญาต</h2>
      {m.tools.length ? (
        <>
          <ul>
            {m.tools.map((t) => (
              <li key={t}>{t} (ผ่านบัญชีที่บริษัทจัดให้เท่านั้น)</li>
            ))}
          </ul>
          <p className="mt-[2mm]">เครื่องมืออื่นนอกรายการนี้ต้องได้รับอนุมัติจากผู้ดูแลนโยบายเป็นลายลักษณ์อักษรก่อนใช้งาน</p>
        </>
      ) : (
        <p>ยังไม่มีเครื่องมือที่ได้รับอนุมัติ การใช้ AI ทุกชนิดต้องได้รับอนุมัติจากผู้ดูแลนโยบายเป็นรายกรณี</p>
      )}

      <h2>4. การจัดชั้นข้อมูลแบบสัญญาณไฟจราจร</h2>
      <table className="keep">
        <thead>
          <tr>
            <th className="w-[20%]">ระดับข้อมูล</th>
            <th className="w-[42%]">ตัวอย่าง</th>
            <th>ข้อกำหนดการใช้กับ AI</th>
          </tr>
        </thead>
        <tbody>
          {m.dataClasses.map((d) => (
            <tr key={d.level}>
              <td className={`font-semibold ${LEVEL_CLASS[d.level]}`}>{d.name}</td>
              <td>{d.examples}</td>
              <td>{d.rule}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>5. สิ่งที่ต้องปฏิบัติ (Do's)</h2>
      <ol>
        {m.dos.map((d) => (
          <li key={d}>{d}</li>
        ))}
      </ol>

      <h2>6. สิ่งที่ห้ามปฏิบัติ (Don'ts)</h2>
      <ol>
        {m.donts.map((d) => (
          <li key={d}>{d}</li>
        ))}
      </ol>

      <h2>7. การรายงานเหตุและการฝ่าฝืน</h2>
      <p>
        เมื่อพบหรือสงสัยว่าข้อมูลส่วนบุคคลรั่วไหลผ่านเครื่องมือ AI ให้แจ้งผู้ดูแลนโยบายทันที บริษัทจะประเมินเหตุและแจ้งสำนักงานคณะกรรมการคุ้มครองข้อมูลส่วนบุคคลภายใน 72
        ชั่วโมงเมื่อเข้าเงื่อนไขตามกฎหมาย การฝ่าฝืนนโยบายนี้ถือเป็นการฝ่าฝืนระเบียบข้อบังคับเกี่ยวกับการทำงาน และอาจถูกพิจารณาโทษทางวินัย
      </p>

      <section className="keep mt-[9mm] border-t border-line-strong pt-[5mm]">
        <h2 className="mt-0">8. การรับทราบนโยบาย</h2>
        <p>ข้าพเจ้าได้อ่านและเข้าใจนโยบายการใช้งานปัญญาประดิษฐ์ภายในองค์กรฉบับนี้แล้ว และยินยอมปฏิบัติตามทุกประการ</p>
        <div className="mt-[10mm] grid grid-cols-2 gap-[12mm]">
          {['พนักงาน', 'ผู้ดูแลนโยบาย'].map((who) => (
            <div key={who}>
              <p className="border-b border-forest pb-[1mm]">&nbsp;</p>
              <p className="mt-[1.5mm] text-[9.5pt]">ลงชื่อ{who}</p>
              <p className="mt-[5mm] border-b border-line-strong pb-[1mm]">&nbsp;</p>
              <p className="mt-[1.5mm] text-[9.5pt]">ชื่อและนามสกุล (ตัวบรรจง)</p>
              <p className="mt-[5mm] border-b border-line-strong pb-[1mm]">&nbsp;</p>
              <p className="mt-[1.5mm] text-[9.5pt]">วันที่</p>
            </div>
          ))}
        </div>
      </section>

      <p className="mt-[10mm] text-[9pt] text-quiet">
        ร่างเอกสารนี้จัดทำโดย AI Governance Toolkit จากผลประเมินเบื้องต้น ควรให้ที่ปรึกษากฎหมายตรวจทานก่อนประกาศใช้
      </p>
    </article>
  )
})
