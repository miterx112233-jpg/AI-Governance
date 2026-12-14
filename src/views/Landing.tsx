import { BookOpenCheck, Globe, Landmark } from 'lucide-react'
import { DIMENSIONS, calculateRiskScore, DEMO_ANSWERS, levelOf } from '../lib/assessment'
import { ScoreBar, TierBadge } from '../components/risk'

const FRAMEWORKS = [
  { icon: Landmark, name: 'PDPA Thailand', thai: 'พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล' },
  { icon: BookOpenCheck, name: 'ETDA AI Governance Guidelines', thai: 'แนวทางธรรมาภิบาล AI ของ ETDA' },
  { icon: Globe, name: 'EU AI Act', thai: 'Risk-Based Approach' },
]

const STEPS = [
  { n: '1', title: 'ตอบคำถามบริบทการใช้งาน', body: 'คำถาม 6 ข้อในภาษาที่ไม่ต้องเป็นนักกฎหมาย ทุกศัพท์เทคนิคมีคำอธิบายกำกับ' },
  { n: '2', title: 'วิเคราะห์คะแนนความเสี่ยง 4 มิติ', body: 'ข้อมูลส่วนบุคคล ลิขสิทธิ์ ความถูกต้อง และการกำกับดูแล พร้อมแหล่งอ้างอิงกฎหมายทุกข้อแนะนำ' },
  { n: '3', title: 'ดาวน์โหลดนโยบาย AI พร้อมใช้งาน', body: 'ปรับชื่อบริษัท เครื่องมือ และกฎเพิ่มเติม แล้วพิมพ์หรือบันทึกเป็นไฟล์ Word เพื่อให้พนักงานลงนาม' },
]

const sample = calculateRiskScore(DEMO_ANSWERS)

export function Landing({ onStart, onDemo }: { onStart: () => void; onDemo: () => void }) {
  return (
    <div className="view-enter">
      <section className="wrap grid items-center gap-12 pb-16 pt-14 lg:grid-cols-12 lg:pb-24 lg:pt-20">
        <div className="lg:col-span-7">
          <h1 className="max-w-2xl">ประเมินความเสี่ยงการใช้ AI และสร้างนโยบายองค์กรสำหรับ SMEs ไทย</h1>
          <p className="mt-6 max-w-xl text-lg text-slate">
            ตรวจจับความเสี่ยงจาก Shadow AI และ PDPA จากคำตอบ 6 ข้อ แล้วแปลงผลประเมินเป็นนโยบาย AI ที่ประกาศใช้ในบริษัทได้ทันที
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <button type="button" className="btn" onClick={onStart}>
              เริ่มประเมินความเสี่ยง<span className="hidden sm:inline">&nbsp;(ใช้เวลา 3 ถึง 5 นาที)</span>
            </button>
            <button type="button" className="btn btn--quiet" onClick={onDemo}>
              ดูตัวอย่างผลวิเคราะห์
            </button>
          </div>
          <p className="mt-3 text-sm text-quiet sm:hidden">ใช้เวลา 3 ถึง 5 นาที</p>
        </div>

        <figure className="m-0 lg:col-span-5">
          <div className="surface p-6 sm:p-7" data-slot="product" aria-label="ตัวอย่างหน้าผลวิเคราะห์">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <TierBadge tier={sample.tier} />
              <p className="num text-3xl font-semibold text-forest">
                {sample.score}
                <span className="text-lg font-normal text-quiet"> / 100</span>
              </p>
            </div>
            <ul className="mt-6 divide-y divide-line">
              {DIMENSIONS.map((d) => (
                <li key={d.key} className="py-3">
                  <div className="mb-2 flex items-baseline justify-between gap-4 text-sm">
                    <span className="font-medium text-forest">{d.label}</span>
                    <span className="num text-forest">{sample.dimensions[d.key]}</span>
                  </div>
                  <ScoreBar value={sample.dimensions[d.key]} tier={levelOf(sample.dimensions[d.key])} label={d.label} />
                </li>
              ))}
            </ul>
          </div>
          <figcaption className="mt-3 text-sm text-quiet">
            ผลจากเคสสาธิต: ร้านค้าออนไลน์ขนาด 11 ถึง 50 คน ที่ยังไม่มีกฎการใช้ AI
          </figcaption>
        </figure>
      </section>

      <section aria-label="กรอบอ้างอิง" className="border-y border-line bg-card">
        <div className="wrap grid gap-6 py-7 md:grid-cols-4 md:items-center">
          <p className="text-sm text-slate">ข้อแนะนำทุกข้ออ้างอิงจากกรอบกฎหมายและแนวปฏิบัติ</p>
          {FRAMEWORKS.map((f) => (
            <div key={f.name} className="flex items-center gap-3">
              <span className="grid size-10 flex-none place-items-center rounded-full border border-line-strong text-forest">
                <f.icon size={18} strokeWidth={1.5} aria-hidden />
              </span>
              <span className="leading-snug">
                <span className="block text-sm font-semibold text-forest">{f.name}</span>
                <span className="block text-sm text-quiet">{f.thai}</span>
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="wrap py-20 lg:py-24">
        <h2 className="max-w-xl text-3xl">จากคำตอบ 6 ข้อ สู่นโยบายที่พนักงานลงนามได้</h2>
        <ol className="mt-12 grid gap-0 border-t border-forest md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.n} className={`pt-6 pb-2 md:pr-8 ${i > 0 ? 'border-t border-line md:border-t-0 md:border-l md:pl-8' : ''}`}>
              <span className="num text-3xl font-medium text-forest">{s.n}</span>
              <h3 className="mt-4 text-xl">{s.title}</h3>
              <p className="mt-2 text-slate">{s.body}</p>
            </li>
          ))}
        </ol>
        <div className="mt-12">
          <button type="button" className="btn btn--quiet" onClick={onStart}>
            เริ่มจากข้อแรก
          </button>
        </div>
      </section>

      <footer className="border-t border-line">
        <div className="wrap flex flex-col gap-2 py-8 text-sm text-quiet md:flex-row md:justify-between">
          <span className="font-medium text-forest">AI Risk Classification & Governance Toolkit for Thai Tech-Enabled SMEs</span>
          <span>ผลประเมินเป็นการประเมินธรรมาภิบาลเบื้องต้น ไม่ใช่คำปรึกษาทางกฎหมาย</span>
        </div>
      </footer>
    </div>
  )
}
