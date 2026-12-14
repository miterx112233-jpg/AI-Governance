import { Check, FileDown, Printer } from 'lucide-react'
import { useMemo, useState } from 'react'
import { TIERS, type RiskResult } from '../lib/assessment'
import { downloadPolicyDoc } from '../lib/exportDoc'
import { STEWARD_ROLES, STRICT_RULES, TOOLS, buildPolicy, type PolicyConfig, type RuleId, type ToolId } from '../lib/policy'
import { PolicyDocument } from '../components/PolicyDocument'

export function PolicyGenerator({
  config,
  onChange,
  result,
  onAssess,
}: {
  config: PolicyConfig
  onChange: (c: PolicyConfig) => void
  result?: RiskResult
  onAssess: () => void
}) {
  const model = useMemo(() => buildPolicy(config, result), [config, result])
  const [saved, setSaved] = useState(false)
  const set = <K extends keyof PolicyConfig>(k: K, v: PolicyConfig[K]) => onChange({ ...config, [k]: v })
  const toggle = <T extends string>(list: T[], id: T) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id])

  const download = () => {
    downloadPolicyDoc(model)
    setSaved(true)
    window.setTimeout(() => setSaved(false), 2400)
  }

  return (
    <div className="wrap view-enter print-reset pb-20 pt-8">
      <div className="grid grid-cols-1 gap-8 print-reset lg:grid-cols-5">
        {/* Configuration */}
        <aside className="no-print lg:col-span-2">
          <div className="surface p-6 lg:sticky" style={{ top: 'calc(var(--nav-height) + var(--space-lg))' }}>
            <h1 className="text-2xl">ปรับแต่งนโยบาย AI</h1>
            <p className="mt-1 text-sm text-slate">ทุกการเปลี่ยนแปลงแสดงผลในเอกสารด้านขวาทันที</p>

            {result ? (
              <p className="mt-4 rounded-field bg-wash px-3 py-2 text-sm text-slate">
                อ้างอิงผลประเมิน: <span className="font-medium text-forest">{TIERS[result.tier].thai}</span>{' '}
                <span className="num text-forest">{result.score}/100</span>
              </p>
            ) : (
              <p className="mt-4 rounded-field bg-wash px-3 py-2 text-sm text-slate">
                ยังไม่มีผลประเมิน เอกสารจะไม่ระบุระดับความเสี่ยง
                <br />
                <button type="button" className="disclosure" onClick={onAssess}>เริ่มทำแบบประเมิน</button>
              </p>
            )}

            <div className="mt-6 space-y-7">
              <div>
                <label htmlFor="company" className="block font-medium text-forest">ชื่อบริษัท</label>
                <input
                  id="company"
                  className="field mt-2"
                  value={config.company}
                  onChange={(e) => set('company', e.target.value)}
                  aria-invalid={!config.company.trim()}
                  aria-describedby="company-help"
                />
                <p id="company-help" className="mt-1.5 min-h-5 text-sm text-crit" aria-live="polite">
                  {!config.company.trim() && 'ใส่ชื่อบริษัทเพื่อให้เอกสารใช้งานได้จริง'}
                </p>
              </div>

              <fieldset className="border-0 p-0">
                <legend className="font-medium text-forest">รายชื่อเครื่องมือ AI ที่อนุญาตให้ใช้</legend>
                <div className="mt-3 flex flex-wrap gap-2">
                  {TOOLS.map((t) => {
                    const on = config.tools.includes(t.id)
                    return (
                      <button
                        key={t.id}
                        type="button"
                        className="chip"
                        aria-pressed={on}
                        onClick={() => set('tools', toggle<ToolId>(config.tools, t.id))}
                      >
                        {on && <Check size={14} strokeWidth={2.25} aria-hidden />}
                        {t.label}
                      </button>
                    )
                  })}
                </div>
              </fieldset>

              <fieldset className="border-0 p-0">
                <legend className="font-medium text-forest">กฎเข้มงวดเพิ่มเติม</legend>
                <div className="mt-3 space-y-3">
                  {STRICT_RULES.map((r) => (
                    <label key={r.id} className="check text-slate">
                      <input
                        type="checkbox"
                        checked={config.rules.includes(r.id)}
                        onChange={() => set('rules', toggle<RuleId>(config.rules, r.id))}
                      />
                      <span>{r.label}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <fieldset className="border-0 p-0">
                <legend className="font-medium text-forest">ชื่อผู้ดูแลด้านข้อมูล</legend>
                <div className="seg mt-3" role="radiogroup" aria-label="ตำแหน่งผู้ดูแล">
                  {STEWARD_ROLES.map((r) => (
                    <label key={r.id}>
                      <input type="radio" name="role" checked={config.role === r.id} onChange={() => set('role', r.id)} />
                      {r.label}
                    </label>
                  ))}
                </div>
                <label htmlFor="steward" className="visually-hidden">ชื่อและนามสกุลผู้ดูแล</label>
                <input
                  id="steward"
                  className="field mt-3"
                  placeholder="ชื่อและนามสกุลผู้ดูแล"
                  value={config.stewardName}
                  onChange={(e) => set('stewardName', e.target.value)}
                />
              </fieldset>
            </div>
          </div>
        </aside>

        {/* Preview */}
        <div className="print-reset lg:col-span-3">
          <div
            className="no-print sticky mb-4 flex flex-wrap items-center justify-between gap-3 rounded-box border border-line bg-card/95 px-4 py-3 shadow-soft backdrop-blur"
            style={{ top: 'calc(var(--nav-height) + var(--space-sm))', zIndex: 'var(--z-sticky)' }}
          >
            <p className="text-sm text-slate">
              ตัวอย่างเอกสาร A4 <span className="num text-forest">{model.docNo}</span>
            </p>
            <div className="flex flex-wrap gap-2">
              <button type="button" className="btn btn--small" onClick={() => window.print()}>
                <Printer size={16} strokeWidth={1.75} aria-hidden />
                พิมพ์ / บันทึกเป็น PDF
              </button>
              <button type="button" className="btn btn--quiet btn--small" onClick={download} aria-describedby="dl-status">
                {saved ? <Check size={16} strokeWidth={2} aria-hidden /> : <FileDown size={16} strokeWidth={1.75} aria-hidden />}
                ดาวน์โหลดไฟล์ Word (.doc)
              </button>
              <span id="dl-status" className="visually-hidden" aria-live="polite">{saved ? 'ดาวน์โหลดไฟล์แล้ว' : ''}</span>
            </div>
          </div>
          <PolicyDocument model={model} />
        </div>
      </div>
    </div>
  )
}
