import { AlertTriangle, CheckCircle2, ChevronDown, ClipboardList, FileText, Info, RotateCcw } from 'lucide-react'
import { useMemo, useState, type KeyboardEvent } from 'react'
import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer, Tooltip } from 'recharts'
import {
  DIMENSIONS,
  TIERS,
  levelOf,
  optionLabel,
  remediationsFor,
  type DimensionKey,
  type Remediation,
  type RiskResult,
} from '../lib/assessment'
import { readTokens } from '../lib/tokens'
import { ScoreBar, TierBadge } from '../components/risk'

const DIM_THAI: Record<DimensionKey, string> = Object.fromEntries(DIMENSIONS.map((d) => [d.key, d.thai])) as Record<DimensionKey, string>

function summaryFor(r: RiskResult) {
  const ranked = [...DIMENSIONS].sort((a, b) => r.dimensions[b.key] - r.dimensions[a.key])
  const [first, second] = ranked
  const t = TIERS[r.tier]
  const lineOne = `${t.summary} ความเสี่ยงหลักอยู่ที่ด้าน${first.thai} (${r.dimensions[first.key]}) และ${second.thai} (${r.dimensions[second.key]})`
  const lineTwo =
    r.tier === 'minimal'
      ? 'รักษามาตรฐานนี้ด้วยการทบทวนผลประเมินทุกไตรมาส และประกาศนโยบายให้พนักงานใหม่รับทราบ'
      : 'เริ่มจากรายการ Quick Wins ด้านล่างซึ่งทำได้ภายในวันนี้ แล้วประกาศใช้นโยบาย AI เพื่อปิดช่องโหว่ระยะยาว'
  return [lineOne, lineTwo]
}

const AXIS_LINES: Record<string, [string, string]> = {
  'Data Privacy (PDPA)': ['Data Privacy', '(PDPA)'],
  'IP & Copyright': ['IP &', 'Copyright'],
  'Accuracy & Hallucination': ['Accuracy &', 'Hallucination'],
  'Internal Governance': ['Internal', 'Governance'],
}

type Anchor = 'start' | 'middle' | 'end' | 'inherit'
type TickProps = { x?: number | string; y?: number | string; label: string; textAnchor?: Anchor; fill: string; score: number }

/** Two short lines per axis, so no label runs off the card at any width. */
function AxisTick({ x = 0, y = 0, label, textAnchor = 'middle', fill, score }: TickProps) {
  const [a, b] = AXIS_LINES[label] ?? [label, '']
  const top = label === DIMENSIONS[0].label // the first axis always sits at twelve o'clock
  const dy = top ? -40 : 4
  return (
    <text x={x} y={y} textAnchor={textAnchor} fill={fill} fontSize={12}>
      <tspan x={x} dy={dy}>{a}</tspan>
      <tspan x={x} dy={15}>{b}</tspan>
      <tspan x={x} dy={16} fontFamily="var(--font-outlier)" fontWeight={600}>{score}</tspan>
    </text>
  )
}

function RiskRadar({ result }: { result: RiskResult }) {
  const c = useMemo(
    () => readTokens({ ink: '--color-ink', ink2: '--color-ink-2', muted: '--color-muted', rule: '--color-rule', surface: '--color-surface' }),
    [],
  )
  const data = DIMENSIONS.map((d) => ({ axis: d.label, thai: d.thai, score: result.dimensions[d.key] }))
  return (
    <div className="h-80 w-full sm:h-96" role="img" aria-label={`แผนภูมิเรดาร์ความเสี่ยง ${data.map((d) => `${d.axis} ${d.score}`).join(', ')}`}>
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart data={data} outerRadius="62%" margin={{ top: 32, right: 40, bottom: 24, left: 40 }}>
          <PolarGrid stroke={c.rule} />
          <PolarAngleAxis
            dataKey="axis"
            tick={(p) => {
              const label = String((p.payload as { value?: unknown } | undefined)?.value ?? '')
              return (
                <AxisTick
                  x={p.x}
                  y={p.y}
                  label={label}
                  textAnchor={p.textAnchor as Anchor}
                  fill={c.ink2}
                  score={data.find((d) => d.axis === label)?.score ?? 0}
                />
              )
            }}
          />
          <PolarRadiusAxis domain={[0, 100]} tickCount={5} tick={false} axisLine={false} />
          <Radar
            dataKey="score"
            name="คะแนนความเสี่ยง"
            stroke={c.ink}
            strokeWidth={2}
            fill={c.ink}
            fillOpacity={0.12}
            dot={{ r: 4, fill: c.ink, stroke: c.surface, strokeWidth: 2 }}
            activeDot={{ r: 6, fill: c.ink, stroke: c.surface, strokeWidth: 2 }}
            isAnimationActive={!window.matchMedia('(prefers-reduced-motion: reduce)').matches}
          />
          <Tooltip
            cursor={false}
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null
              const p = payload[0].payload as (typeof data)[number]
              return (
                <div className="rounded-field border border-line bg-card px-3 py-2 text-sm shadow-page">
                  <p className="font-medium text-forest">{p.axis}</p>
                  <p className="text-quiet">{p.thai}</p>
                  <p className="mt-1 text-forest">
                    <span className="num font-semibold">{p.score}</span> / 100
                  </p>
                </div>
              )
            }}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  )
}

function RemediationRow({ item, done, onToggle }: { item: Remediation; done: boolean; onToggle: () => void }) {
  const [open, setOpen] = useState(false)
  const id = `cite-${item.id}`
  return (
    <li className="py-5">
      <div className="flex gap-4">
        <label className="check pt-0.5" aria-label={`ทำแล้ว: ${item.title}`}>
          <input type="checkbox" checked={done} onChange={onToggle} />
        </label>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-1">
            <h3 className={`max-w-3xl text-base ${done ? 'text-quiet line-through decoration-line-strong' : ''}`}>{item.title}</h3>
            <span className="text-sm text-quiet">{DIM_THAI[item.dimension]}</span>
          </div>
          <p className="mt-1 max-w-3xl text-sm leading-relaxed text-slate">{item.detail}</p>
          <button type="button" className="disclosure mt-2" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}>
            แหล่งอ้างอิงกฎหมาย<span className="hidden sm:inline">&nbsp;(RAG Citation)</span>
            <ChevronDown size={16} strokeWidth={1.75} aria-hidden />
          </button>
          <div id={id} hidden={!open} className="mt-3 space-y-4">
            {item.citations.map((c) => (
              <blockquote key={c.source + c.article} className="cite m-0 max-w-3xl">
                <p className="text-sm text-forest">
                  <span className="font-semibold">{c.source}</span>
                  <span className="num ml-2 text-forest">{c.article}</span>
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-forest">{c.excerpt}</p>
                <p className="mt-1.5 text-sm leading-relaxed text-slate">ความเกี่ยวข้อง: {c.relevance}</p>
              </blockquote>
            ))}
            <p className="text-xs text-quiet">ข้อความอ้างอิงเป็นการสรุปสาระสำคัญจากแหล่งที่ระบุ ไม่ใช่ถ้อยคำตามตัวบทฉบับเต็ม</p>
          </div>
        </div>
      </div>
    </li>
  )
}

export function Dashboard({
  result,
  done,
  onToggleDone,
  onPolicy,
  onRestart,
  onStart,
  onDemo,
}: {
  result?: RiskResult
  done: string[]
  onToggleDone: (id: string) => void
  onPolicy: () => void
  onRestart: () => void
  onStart: () => void
  onDemo: () => void
}) {
  const [tab, setTab] = useState<'quick' | 'long'>('quick')

  if (!result) {
    return (
      <div className="wrap view-enter max-w-3xl py-24">
        <div className="surface px-5 py-12 text-center sm:px-8">
          <ClipboardList className="mx-auto text-quiet" size={32} strokeWidth={1.5} aria-hidden />
          <h1 className="mt-4 text-2xl">ยังไม่มีผลประเมิน</h1>
          <p className="mx-auto mt-2 max-w-md text-slate">ตอบคำถาม 6 ข้อเพื่อดูคะแนนความเสี่ยง 4 มิติและแผนปรับปรุง หรือเปิดเคสสาธิตเพื่อดูหน้าตาผลลัพธ์</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <button type="button" className="btn" onClick={onStart}>เริ่มประเมินความเสี่ยง</button>
            <button type="button" className="btn btn--quiet" onClick={onDemo}>โหลดเคสสาธิต</button>
          </div>
        </div>
      </div>
    )
  }

  const items = remediationsFor(result)
  const quick = items.filter((i) => i.horizon === 'quick')
  const long = items.filter((i) => i.horizon === 'long')
  const shown = tab === 'quick' ? quick : long
  const doneCount = items.filter((i) => done.includes(i.id)).length
  const [lineOne, lineTwo] = summaryFor(result)
  const profile = [optionLabel('business', result.answers.business), optionLabel('size', result.answers.size)].filter(Boolean).join(', ')

  const onTabKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      const nextTab = tab === 'quick' ? 'long' : 'quick'
      setTab(nextTab)
      document.getElementById(`tab-${nextTab}`)?.focus()
    }
  }

  return (
    <div className="wrap view-enter pb-20 pt-10">
      <div className="grid grid-cols-12 gap-5">
        {/* Executive summary */}
        <section className="surface col-span-12 p-5 md:p-8" aria-labelledby="summary-head">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-4 lg:border-r lg:border-line lg:pr-8">
              <TierBadge tier={result.tier} />
              <p className="num mt-5 text-forest" aria-label={`คะแนนรวม ${result.score} จาก 100`}>
                <span className="text-6xl font-semibold leading-none">{result.score}</span>
                <span className="text-2xl text-quiet"> / 100</span>
              </p>
            </div>
            <div className="lg:col-span-8">
              <h1 id="summary-head" className="text-2xl">ผลประเมินความเสี่ยงการใช้ AI</h1>
              <p className="mt-1 text-sm text-quiet">{profile}</p>
              <p className="mt-3 max-w-3xl text-slate">{lineOne}</p>
              <p className="mt-1 max-w-3xl text-slate">{lineTwo}</p>
              {result.escalation && (
                <p className="mt-3 flex gap-2 text-sm text-crit">
                  <AlertTriangle className="mt-1 flex-none" size={16} strokeWidth={1.75} aria-hidden />
                  {result.escalation}
                </p>
              )}
              <div className="mt-6 flex flex-wrap items-center gap-3">
              <button type="button" className="btn" onClick={onPolicy}>
                <FileText size={18} strokeWidth={1.75} aria-hidden />
                <span className="sm:hidden">สร้างนโยบาย AI</span>
                <span className="hidden sm:inline">สร้างเอกสารนโยบาย AI จากผลประเมินนี้</span>
              </button>
              <button type="button" className="btn btn--ghost btn--small" onClick={onRestart}>
                <RotateCcw size={15} strokeWidth={1.75} aria-hidden />
                ทำแบบประเมินใหม่
              </button>
              </div>
            </div>
          </div>
        </section>

        {/* Radar */}
        <section className="surface col-span-12 flex flex-col p-6 lg:col-span-5" aria-labelledby="radar-head">
          <h2 id="radar-head">ภาพรวมความเสี่ยง 4 มิติ</h2>
          <p className="mt-1 text-sm text-quiet">ยิ่งพื้นที่กว้าง ความเสี่ยงยิ่งสูง คะแนนเต็ม 100 ต่อมิติ</p>
          <div className="mt-4 flex flex-1 items-center">
            <RiskRadar result={result} />
          </div>
        </section>

        {/* Breakdown */}
        <section className="surface col-span-12 p-6 lg:col-span-7" aria-labelledby="breakdown-head">
          <h2 id="breakdown-head">คะแนนรายมิติและประเด็นที่พบ</h2>
          <ul className="mt-2 divide-y divide-line">
            {DIMENSIONS.map((d) => {
              const v = result.dimensions[d.key]
              const lvl = levelOf(v)
              const flags = result.flags.filter((f) => f.dimension === d.key)
              return (
                <li key={d.key} className="py-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <p>
                      <span className="font-semibold text-forest">{d.label}</span>
                      <span className="ml-2 text-sm text-quiet">{d.thai}</span>
                    </p>
                    <p className="flex items-center gap-3">
                      <span className="text-sm text-slate">{TIERS[lvl].thai}</span>
                      <span className="num w-10 text-right text-lg font-semibold text-forest">{v}</span>
                    </p>
                  </div>
                  <div className="mt-2">
                    <ScoreBar value={v} tier={lvl} label={`${d.label} ${v} จาก 100`} />
                  </div>
                  {flags.length ? (
                    <ul className="mt-3 space-y-1.5">
                      {flags.map((f) => (
                        <li key={f.text} className="flex gap-2 text-sm text-slate">
                          <AlertTriangle className="mt-1 flex-none text-high" size={14} strokeWidth={2} aria-hidden />
                          {f.text}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-3 flex gap-2 text-sm text-slate">
                      <CheckCircle2 className="mt-1 flex-none text-low" size={14} strokeWidth={2} aria-hidden />
                      ไม่พบประเด็นเสี่ยงจากคำตอบในมิตินี้
                    </p>
                  )}
                </li>
              )
            })}
          </ul>
        </section>

        {/* Remediation */}
        <section className="surface col-span-12 p-5 md:p-8" aria-labelledby="plan-head">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 id="plan-head">แผนปรับปรุงที่แนะนำ</h2>
              <p className="mt-1 text-sm text-quiet">ทุกข้อมาจากคำตอบของคุณ พร้อมแหล่งอ้างอิงกฎหมายที่ตรวจสอบได้</p>
            </div>
            <div className="w-56">
              <p className="text-sm text-slate" aria-live="polite">
                ทำแล้ว <span className="num font-semibold text-forest">{doneCount}</span> จาก <span className="num">{items.length}</span> รายการ
              </p>
              <div className="bar mt-2" aria-hidden>
                <span className="bg-forest" style={{ transform: `scaleX(${items.length ? doneCount / items.length : 0})` }} />
              </div>
            </div>
          </div>

          <div role="tablist" aria-label="ระยะเวลาดำเนินการ" className="tabs mt-6" onKeyDown={onTabKey}>
            {([
              ['quick', 'Quick Wins', '(ทำได้ทันทีวันนี้)', quick.length],
              ['long', 'Long-term', 'Governance (ระยะกลาง-ยาว)', long.length],
            ] as const).map(([key, label, thai, n]) => (
              <button
                key={key}
                id={`tab-${key}`}
                type="button"
                role="tab"
                aria-selected={tab === key}
                aria-controls={`panel-${key}`}
                tabIndex={tab === key ? 0 : -1}
                className="tab"
                onClick={() => setTab(key)}
              >
                <span>
                  {label}
                  <span className="hidden sm:inline">&nbsp;{thai}</span>
                </span>
                <span className="num rounded-full bg-wash px-2 text-xs text-slate">{n}</span>
              </button>
            ))}
          </div>

          <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
            {shown.length ? (
              <ul className="divide-y divide-line">
                {shown.map((item) => (
                  <RemediationRow key={item.id} item={item} done={done.includes(item.id)} onToggle={() => onToggleDone(item.id)} />
                ))}
              </ul>
            ) : (
              <p className="py-8 text-slate">ไม่มีรายการในหมวดนี้สำหรับผลประเมินของคุณ</p>
            )}
          </div>
        </section>

        {/* Disclaimer */}
        <aside className="col-span-12 flex gap-3 rounded-box bg-wash px-5 py-4 text-sm text-slate" aria-label="ข้อจำกัดความรับผิดชอบ">
          <Info className="mt-1 flex-none text-quiet" size={16} strokeWidth={1.75} aria-hidden />
          <p className="max-w-none">
            ผลลัพธ์นี้เป็นการประเมินธรรมาภิบาล AI เบื้องต้นจากคำตอบของผู้ใช้ ไม่ใช่คำปรึกษาทางกฎหมายอย่างเป็นทางการ
            ก่อนตัดสินใจที่มีผลทางกฎหมาย ควรปรึกษาทนายความหรือผู้เชี่ยวชาญด้านการคุ้มครองข้อมูลส่วนบุคคล
          </p>
        </aside>
      </div>
    </div>
  )
}
