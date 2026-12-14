import { Check, ChevronLeft } from 'lucide-react'
import { Fragment, useEffect, useRef, type ReactNode } from 'react'
import { QUESTIONS, type Answers, type Question } from '../lib/assessment'
import { Term } from '../components/Term'

function TitleWithTerms({ q }: { q: Question }) {
  if (!q.terms?.length) return <>{q.title}</>
  let parts: ReactNode[] = [q.title]
  for (const t of q.terms) {
    parts = parts.flatMap((p, i) => {
      if (typeof p !== 'string' || !p.includes(t.match)) return [p]
      const [before, ...rest] = p.split(t.match)
      return [
        before,
        <Fragment key={`${t.key}-${i}`}>
          {t.match}
          <Term term={t.key} />
        </Fragment>,
        rest.join(t.match),
      ]
    })
  }
  return <>{parts}</>
}

export function Assessment({
  step,
  answers,
  onAnswer,
  onStep,
  onFinish,
}: {
  step: number
  answers: Answers
  onAnswer: (key: keyof Answers, value: string) => void
  onStep: (n: number) => void
  onFinish: () => void
}) {
  const q = QUESTIONS[step]
  const total = QUESTIONS.length
  const answered = Boolean(answers[q.id]) && (!q.sizeOptions || Boolean(answers.size))
  const last = step === total - 1
  const headRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    headRef.current?.focus({ preventScroll: true })
    window.scrollTo({ top: 0 })
  }, [step])

  const next = () => (last ? onFinish() : onStep(step + 1))

  return (
    <div className="wrap max-w-3xl pb-20 pt-10">
      <div className="flex items-baseline justify-between gap-4 text-sm">
        <p className="font-medium text-forest" role="status">
          ขั้นตอนที่ <span className="num">{step + 1}</span> จาก <span className="num">{total}</span>
        </p>
        <p className="text-quiet">ใช้เวลาประมาณ 3 ถึง 5 นาที</p>
      </div>
      <div
        className="bar mt-3"
        role="progressbar"
        aria-label="ความคืบหน้าแบบประเมิน"
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={step + 1}
      >
        <span className="bg-forest" style={{ transform: `scaleX(${(step + 1) / total})` }} />
      </div>

      <div key={q.id} className="view-enter mt-12">
        <h1 ref={headRef} tabIndex={-1} className="text-3xl outline-none">
          <TitleWithTerms q={q} />
        </h1>
        <p className="mt-3 max-w-2xl text-slate">{q.helper}</p>

        <fieldset className="mt-8 border-0 p-0">
          <legend className="visually-hidden">{q.title}</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {q.options.map((o) => (
              <label key={o.id} className="choice">
                <input
                  type="radio"
                  name={q.id}
                  value={o.id}
                  checked={answers[q.id] === o.id}
                  onChange={() => onAnswer(q.id, o.id)}
                />
                <span className="choice__mark" aria-hidden>
                  <Check size={12} strokeWidth={3} />
                </span>
                <span>
                  <span className="block font-medium text-forest">{o.label}</span>
                  <span className="mt-1 block text-sm leading-relaxed text-slate">{o.detail}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        {q.sizeOptions && (
          <fieldset className="seg mt-8 flex-col gap-3">
            <legend className="mb-3 font-medium text-forest">จำนวนพนักงานทั้งหมด</legend>
            <div className="flex flex-wrap gap-2">
              {q.sizeOptions.map((o) => (
                <label key={o.id}>
                  <input
                    type="radio"
                    name="size"
                    value={o.id}
                    checked={answers.size === o.id}
                    onChange={() => onAnswer('size', o.id)}
                  />
                  {o.label}
                </label>
              ))}
            </div>
          </fieldset>
        )}
      </div>

      <div className="mt-12 flex items-center justify-between gap-4 border-t border-line pt-6">
        <button
          type="button"
          className="btn btn--ghost"
          onClick={() => onStep(step - 1)}
          disabled={step === 0}
        >
          <ChevronLeft size={18} strokeWidth={1.75} aria-hidden />
          ย้อนกลับ
        </button>
        <div className="flex items-center gap-4">
          {!answered && <span className="hidden text-sm text-quiet sm:inline">เลือกคำตอบเพื่อไปต่อ</span>}
          <button type="button" className="btn" onClick={next} disabled={!answered}>
            {last ? 'ดูผลการประเมิน' : 'ถัดไป'}
          </button>
        </div>
      </div>
    </div>
  )
}
