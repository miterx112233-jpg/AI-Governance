import { FileSearch, Scale } from 'lucide-react'

export type View = 'landing' | 'assessment' | 'dashboard' | 'policy'

const STEPS: { view: View; label: string }[] = [
  { view: 'landing', label: 'หน้าแรก' },
  { view: 'assessment', label: 'แบบประเมิน' },
  { view: 'dashboard', label: 'ผลวิเคราะห์' },
  { view: 'policy', label: 'นโยบาย AI' },
]

export function Navbar({ view, onNavigate, onDemo }: { view: View; onNavigate: (v: View) => void; onDemo: () => void }) {
  return (
    <header
      className="no-print sticky top-0 border-b border-line bg-card/90 backdrop-blur"
      style={{ zIndex: 'var(--z-sticky-nav)' }}
    >
      <div className="wrap flex h-(--nav-height) items-center gap-2 sm:gap-4">
        <button
          type="button"
          onClick={() => onNavigate('landing')}
          className="step-link -ml-2 gap-2.5 text-forest"
          aria-label="AI Risk Classification & Governance Toolkit กลับหน้าแรก"
        >
          <span className="grid size-8 place-items-center rounded-field bg-forest text-on-forest">
            <Scale size={17} strokeWidth={1.75} aria-hidden />
          </span>
          <span className="hidden flex-col text-left leading-tight md:flex">
            <span className="text-sm font-semibold text-forest">AI Governance Toolkit</span>
            <span className="text-xs text-quiet">ประเมินความเสี่ยง AI สำหรับ SMEs ไทย</span>
          </span>
        </button>

        <nav aria-label="ขั้นตอน" className="mx-auto">
          <ol className="flex items-center gap-1">
            {STEPS.map((s, i) => (
              <li key={s.view} className="flex items-center">
                {i > 0 && <span aria-hidden className="mx-1 hidden h-px w-5 bg-line-strong lg:block" />}
                <button
                  type="button"
                  className="step-link"
                  aria-current={view === s.view ? 'step' : undefined}
                  onClick={() => onNavigate(s.view)}
                >
                  <span className="step-link__n">{i + 1}</span>
                  <span className="hidden sm:inline">{s.label}</span>
                </button>
              </li>
            ))}
          </ol>
        </nav>

        <button
          type="button"
          className="btn btn--quiet btn--small px-3 lg:px-4"
          onClick={onDemo}
          aria-label="โหลดตัวอย่างเคสความเสี่ยงสูง (Demo)"
        >
          <FileSearch size={16} strokeWidth={1.75} aria-hidden />
          <span className="hidden lg:inline">โหลดตัวอย่างเคสความเสี่ยงสูง (Demo)</span>
          <span className="hidden sm:inline lg:hidden">Demo</span>
        </button>
      </div>
    </header>
  )
}
