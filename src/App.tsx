import { useCallback, useEffect, useMemo, useState } from 'react'
import { Navbar, type View } from './components/Navbar'
import { DEMO_ANSWERS, calculateRiskScore, isComplete, type Answers } from './lib/assessment'
import { DEFAULT_CONFIG, type PolicyConfig } from './lib/policy'
import { Landing } from './views/Landing'
import { Assessment } from './views/Assessment'
import { Dashboard } from './views/Dashboard'
import { PolicyGenerator } from './views/PolicyGenerator'

const VIEWS: View[] = ['landing', 'assessment', 'dashboard', 'policy']

const viewFromHash = (): View => {
  const v = window.location.hash.replace(/^#\/?/, '') as View
  return VIEWS.includes(v) ? v : 'landing'
}

const demoLink = new URLSearchParams(window.location.search).has('demo')

export default function App() {
  const [view, setView] = useState<View>(viewFromHash)
  const [answers, setAnswers] = useState<Answers>(demoLink ? DEMO_ANSWERS : {})
  const [step, setStep] = useState(0)
  const [submitted, setSubmitted] = useState<Answers | null>(demoLink ? DEMO_ANSWERS : null)
  const [done, setDone] = useState<string[]>([])
  const [config, setConfig] = useState<PolicyConfig>(DEFAULT_CONFIG)

  const result = useMemo(() => (submitted && isComplete(submitted) ? calculateRiskScore(submitted) : undefined), [submitted])

  // The view lives in the URL, so back and forward work and a link opens the same screen.
  useEffect(() => {
    const onHash = () => setView(viewFromHash())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const navigate = useCallback((v: View) => {
    if (window.location.hash !== `#/${v}`) window.location.hash = `/${v}`
    setView(v)
    window.scrollTo({ top: 0 })
  }, [])

  const loadDemo = useCallback(() => {
    setAnswers(DEMO_ANSWERS)
    setSubmitted(DEMO_ANSWERS)
    setStep(0)
    setDone([])
    navigate('dashboard')
  }, [navigate])

  const restart = () => {
    setAnswers({})
    setSubmitted(null)
    setStep(0)
    setDone([])
    navigate('assessment')
  }

  useEffect(() => {
    const titles: Record<View, string> = {
      landing: 'AI Governance Toolkit สำหรับ SMEs ไทย',
      assessment: `แบบประเมิน ข้อ ${step + 1} | AI Governance Toolkit`,
      dashboard: 'ผลวิเคราะห์ความเสี่ยง | AI Governance Toolkit',
      policy: 'สร้างนโยบาย AI | AI Governance Toolkit',
    }
    document.title = titles[view]
  }, [view, step])

  return (
    <>
      <a className="skip no-print" href="#main">ข้ามไปยังเนื้อหา</a>
      <Navbar view={view} onNavigate={navigate} onDemo={loadDemo} />
      <main id="main" key={view} className="print-reset">
        {view === 'landing' && <Landing onStart={() => navigate('assessment')} onDemo={loadDemo} />}
        {view === 'assessment' && (
          <Assessment
            step={step}
            answers={answers}
            onAnswer={(k, v) => setAnswers((a) => ({ ...a, [k]: v }))}
            onStep={(n) => setStep(Math.max(0, Math.min(n, 5)))}
            onFinish={() => {
              setSubmitted(answers)
              setDone([])
              navigate('dashboard')
            }}
          />
        )}
        {view === 'dashboard' && (
          <Dashboard
            result={result}
            done={done}
            onToggleDone={(id) => setDone((d) => (d.includes(id) ? d.filter((x) => x !== id) : [...d, id]))}
            onPolicy={() => navigate('policy')}
            onRestart={restart}
            onStart={() => navigate('assessment')}
            onDemo={loadDemo}
          />
        )}
        {view === 'policy' && <PolicyGenerator config={config} onChange={setConfig} result={result} onAssess={() => navigate('assessment')} />}
      </main>
    </>
  )
}
