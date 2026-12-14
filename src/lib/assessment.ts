// Rule-based assessment model: questions, scoring, remediation and citations.
// Everything here is deterministic: the same answers always give the same result.

export type DimensionKey = 'privacy' | 'ip' | 'accuracy' | 'governance'
export type Tier = 'minimal' | 'limited' | 'high' | 'unacceptable'
export type Points = Partial<Record<DimensionKey, number>>

export interface Flag {
  dimension: DimensionKey
  text: string
}

export interface Option {
  id: string
  label: string
  detail: string
  points: Points
  flag?: string
}

export interface Question {
  id: QuestionId
  title: string
  /** Phrases in the title that get a plain-language explainer. */
  terms?: { key: TermKey; match: string }[]
  helper: string
  options: Option[]
  /** Question 1 also asks for team size. */
  sizeOptions?: Option[]
}

export type QuestionId = 'business' | 'customerData' | 'sensitiveData' | 'humanReview' | 'copyright' | 'governance'
export type Answers = Partial<Record<QuestionId | 'size', string>>

export type TermKey = 'publicAi' | 'training' | 'sensitive' | 'hitl' | 'copyright' | 'policy' | 'shadowAi'

export const TERMS: Record<TermKey, { label: string; body: string }> = {
  publicAi: {
    label: 'AI สาธารณะ',
    body: 'บริการ AI ที่ใครก็สมัครใช้ได้ด้วยบัญชีส่วนตัว เช่น ChatGPT หรือ Claude รุ่นฟรีและรุ่นบุคคล ข้อมูลที่พิมพ์เข้าไปจะถูกส่งไปประมวลผลบนเซิร์ฟเวอร์ของผู้ให้บริการในต่างประเทศ',
  },
  training: {
    label: 'การเก็บข้อมูลเทรน',
    body: 'ค่าเริ่มต้นของบัญชีส่วนตัวหลายเจ้าอนุญาตให้ผู้ให้บริการนำบทสนทนาไปปรับปรุงโมเดล หากไม่ปิด ข้อมูลลูกค้าที่วางลงไปอาจถูกเก็บไว้นานกว่าที่บริษัทควบคุมได้',
  },
  sensitive: {
    label: 'ข้อมูลอ่อนไหว',
    body: 'ข้อมูลที่กฎหมาย PDPA กำหนดให้คุ้มครองเข้มกว่าปกติ เช่น ข้อมูลสุขภาพ ข้อมูลชีวภาพอย่างลายนิ้วมือหรือใบหน้า ศาสนา และประวัติอาชญากรรม ส่วนเลขบัตรประชาชนและเอกสารการเงินเป็นข้อมูลส่วนบุคคลที่รั่วไหลแล้วเสียหายสูง',
  },
  hitl: {
    label: 'Human-in-the-loop',
    body: 'การให้คนตรวจและรับผิดชอบผลลัพธ์ของ AI ก่อนนำไปใช้จริง AI อาจตอบผิดอย่างมั่นใจ (Hallucination) จึงต้องมีคนอ่านก่อนส่งถึงลูกค้าหรือก่อนตัดสินใจ',
  },
  copyright: {
    label: 'ลิขสิทธิ์งานจาก AI',
    body: 'ภาพ ข้อความ หรือโค้ดที่ AI สร้างอาจคล้ายงานของผู้อื่นที่มีลิขสิทธิ์ และงานที่ AI สร้างเองทั้งหมดอาจไม่ได้รับความคุ้มครองลิขสิทธิ์ให้บริษัท',
  },
  policy: {
    label: 'นโยบายการใช้ AI',
    body: 'เอกสารที่บอกพนักงานชัดเจนว่าใช้เครื่องมือ AI ตัวไหนได้ ใส่ข้อมูลประเภทใดได้หรือห้าม และใครเป็นผู้อนุมัติ เป็นหลักฐานว่าบริษัทมีมาตรการกำกับดูแล',
  },
  shadowAi: {
    label: 'Shadow AI',
    body: 'การที่พนักงานใช้เครื่องมือ AI ในงานโดยที่บริษัทไม่รู้หรือไม่ได้อนุมัติ เช่น สมัครบัญชีส่วนตัวแล้ววางข้อมูลลูกค้าลงไป',
  },
}

export const QUESTIONS: Question[] = [
  {
    id: 'business',
    title: 'ธุรกิจของคุณเป็นประเภทใด และมีพนักงานกี่คน',
    helper: 'ประเภทธุรกิจบอกเราว่าข้อมูลและผลงานแบบไหนผ่านมือ AI บ่อยที่สุด',
    options: [
      { id: 'ecommerce', label: 'E-commerce / ร้านค้าออนไลน์', detail: 'ขายสินค้าออนไลน์ ดูแลแชตลูกค้า ที่อยู่จัดส่ง และประวัติการสั่งซื้อ', points: { privacy: 3, ip: 1, accuracy: 1, governance: 1 }, flag: 'ถือข้อมูลลูกค้าจำนวนมาก เช่น ชื่อ ที่อยู่ เบอร์โทร และประวัติการซื้อ' },
      { id: 'agency', label: 'Digital Agency', detail: 'ผลิตคอนเทนต์ ภาพ และแคมเปญให้แบรนด์ลูกค้า', points: { privacy: 2, ip: 3, accuracy: 2, governance: 1 }, flag: 'ส่งมอบงานสร้างสรรค์ให้ลูกค้าเป็นสินค้าหลัก' },
      { id: 'software', label: 'Software House', detail: 'พัฒนาระบบและแอปพลิเคชันตามสัญญาจ้าง', points: { privacy: 2, ip: 3, accuracy: 3, governance: 1 }, flag: 'โค้ดที่ AI ช่วยเขียนถูกส่งมอบในระบบของลูกค้า' },
      { id: 'general', label: 'ธุรกิจบริการทั่วไป', detail: 'เช่น สำนักงานบัญชี คลินิก ที่ปรึกษา หรือธุรกิจบริการอื่น', points: { privacy: 1, ip: 1, accuracy: 1, governance: 1 } },
    ],
    sizeOptions: [
      { id: 'xs', label: '1 ถึง 10 คน', detail: '', points: { governance: 1 } },
      { id: 'sm', label: '11 ถึง 50 คน', detail: '', points: { governance: 2 } },
      { id: 'md', label: '51 ถึง 200 คน', detail: '', points: { governance: 3 }, flag: 'พนักงานหลายทีม ควบคุมการใช้เครื่องมือ AI ได้ยากขึ้น' },
    ],
  },
  {
    id: 'customerData',
    title: 'พนักงานเคยนำข้อมูลลูกค้าไปใส่ใน AI สาธารณะโดยไม่ได้ปิดการเก็บข้อมูลเทรนหรือไม่',
    terms: [{ key: 'publicAi', match: 'AI สาธารณะ' }, { key: 'training', match: 'การเก็บข้อมูลเทรน' }],
    helper: 'เช่น วางไฟล์ Excel รายชื่อลูกค้า เบอร์โทร หรือแชตลูกค้าลงใน ChatGPT หรือ Claude เพื่อให้สรุปหรือร่างคำตอบ',
    options: [
      { id: 'never', label: 'ไม่เคยเลย', detail: 'มีข้อห้ามชัดเจน และเชื่อว่าพนักงานปฏิบัติตาม', points: {} },
      { id: 'enterprise', label: 'เคย แต่ใช้บัญชีองค์กรหรือปิดการเทรนแล้ว', detail: 'ใช้ ChatGPT Team, Claude for Work หรือบัญชีที่ตั้งค่าไม่ให้นำข้อมูลไปเทรน', points: { privacy: 2 } },
      { id: 'sometimes', label: 'มีบ้างเป็นครั้งคราว', detail: 'บางคนใช้บัญชีส่วนตัวเมื่องานเร่ง', points: { privacy: 6, governance: 2 }, flag: 'ข้อมูลลูกค้าถูกส่งไปยังบัญชี AI ส่วนตัวเป็นครั้งคราว' },
      { id: 'regular', label: 'ทำเป็นประจำ', detail: 'เป็นส่วนหนึ่งของงานประจำวัน เช่น ตอบแชตหรือทำรายงาน', points: { privacy: 10, governance: 3 }, flag: 'ข้อมูลลูกค้าถูกส่งไปยัง AI สาธารณะเป็นประจำ โดยไม่ได้ปิดการเก็บข้อมูลเทรน' },
      { id: 'unsure', label: 'ไม่แน่ใจ', detail: 'บริษัทไม่รู้ว่าพนักงานใช้เครื่องมือ AI อะไรบ้าง', points: { privacy: 7, governance: 3 }, flag: 'บริษัทมองไม่เห็นการใช้ AI ของพนักงาน (Shadow AI)' },
    ],
  },
  {
    id: 'sensitiveData',
    title: 'มีการนำข้อมูลอ่อนไหวไปประมวลผลผ่าน AI หรือไม่',
    terms: [{ key: 'sensitive', match: 'ข้อมูลอ่อนไหว' }],
    helper: 'เช่น สำเนาบัตรประชาชน ข้อมูลสุขภาพหรือประวัติการรักษา สลิปเงินเดือน รายการเดินบัญชี หรือเอกสารการเงิน',
    options: [
      { id: 'never', label: 'ไม่เคย', detail: 'เอกสารประเภทนี้ไม่เคยถูกส่งเข้า AI', points: {} },
      { id: 'masked', label: 'ใช้เฉพาะเอกสารที่ลบข้อมูลระบุตัวตนแล้ว', detail: 'ปิดชื่อ เลขบัตร และเลขบัญชีก่อนทุกครั้ง', points: { privacy: 2 } },
      { id: 'sometimes', label: 'มีบ้าง', detail: 'เช่น ให้ AI อ่านเอกสารเพื่อกรอกข้อมูลหรือสรุป', points: { privacy: 7, accuracy: 1 }, flag: 'เอกสารที่มีข้อมูลอ่อนไหวถูกส่งให้ AI อ่านเป็นบางครั้ง' },
      { id: 'regular', label: 'เป็นประจำ', detail: 'AI เป็นส่วนหนึ่งของขั้นตอนตรวจเอกสารหรือคัดกรอง', points: { privacy: 10, accuracy: 2 }, flag: 'ข้อมูลอ่อนไหวผ่าน AI เป็นประจำ ซึ่ง PDPA กำหนดให้ต้องได้รับความยินยอมโดยชัดแจ้ง' },
    ],
  },
  {
    id: 'humanReview',
    title: 'ผลลัพธ์จาก AI ถูกส่งต่อให้ลูกค้าหรือใช้ตัดสินใจ โดยไม่มีคนตรวจสอบ (Human-in-the-loop) หรือไม่',
    terms: [{ key: 'hitl', match: '(Human-in-the-loop)' }],
    helper: 'เช่น ให้ AI ตอบแชตลูกค้าอัตโนมัติ ส่งใบเสนอราคาที่ AI ร่าง หรือใช้ AI คัดกรองผู้สมัครงาน',
    options: [
      { id: 'always', label: 'มีคนตรวจทุกชิ้นก่อนใช้', detail: 'AI เป็นผู้ช่วยร่าง คนเป็นผู้ตัดสินใจและส่งงาน', points: {} },
      { id: 'important', label: 'ตรวจเฉพาะงานสำคัญ', detail: 'งานทั่วไปส่งตรงได้ งานที่มีมูลค่าสูงจึงมีคนอ่าน', points: { accuracy: 4, governance: 1 }, flag: 'งานบางส่วนส่งถึงลูกค้าโดยไม่มีคนตรวจ' },
      { id: 'mostly', label: 'ส่วนใหญ่ส่งตรงโดยไม่ตรวจ', detail: 'เชื่อผลลัพธ์ของ AI เป็นหลักเพื่อความรวดเร็ว', points: { accuracy: 7, governance: 2 }, flag: 'ผลลัพธ์ส่วนใหญ่ของ AI ถึงมือลูกค้าโดยไม่มีคนตรวจ เสี่ยงต่อข้อมูลผิด (Hallucination)' },
      { id: 'automated', label: 'ใช้ AI ตัดสินใจเรื่องที่กระทบบุคคลโดยอัตโนมัติ', detail: 'เช่น คัดผู้สมัครงานออก อนุมัติเครดิต หรือปฏิเสธคำขอของลูกค้า', points: { accuracy: 10, governance: 3 }, flag: 'AI ตัดสินใจเรื่องที่กระทบสิทธิของบุคคลโดยไม่มีคนทบทวน' },
    ],
  },
  {
    id: 'copyright',
    title: 'มีการนำภาพ ข้อความ หรือโค้ดที่ AI สร้างไปใช้เชิงพาณิชย์โดยไม่ได้เช็กลิขสิทธิ์หรือไม่',
    terms: [{ key: 'copyright', match: 'เช็กลิขสิทธิ์' }],
    helper: 'เช่น ใช้ภาพจาก AI ในโฆษณา ส่งบทความที่ AI เขียนให้ลูกค้า หรือรวมโค้ดที่ AI สร้างไว้ในงานส่งมอบ',
    options: [
      { id: 'none', label: 'ไม่ได้ใช้ในเชิงพาณิชย์', detail: 'ใช้ AI เพื่อระดมความคิดหรืองานภายในเท่านั้น', points: {} },
      { id: 'checked', label: 'ใช้ และตรวจสอบสิทธิ์ทุกครั้ง', detail: 'เช็กความคล้ายงานต้นฉบับและเงื่อนไขการใช้งานของเครื่องมือ', points: { ip: 1 } },
      { id: 'sometimes', label: 'ใช้ ตรวจบ้างบางครั้ง', detail: 'ขึ้นอยู่กับความเร่งของงานและผู้รับผิดชอบ', points: { ip: 5 }, flag: 'งานที่ AI สร้างบางส่วนถูกใช้เชิงพาณิชย์โดยไม่ได้ตรวจลิขสิทธิ์' },
      { id: 'never', label: 'ใช้ โดยไม่เคยตรวจ', detail: 'ถือว่าผลงานจาก AI ใช้ได้อิสระ', points: { ip: 10 }, flag: 'งานจาก AI ถูกใช้เชิงพาณิชย์โดยไม่เคยตรวจลิขสิทธิ์' },
    ],
  },
  {
    id: 'governance',
    title: 'ปัจจุบันบริษัทมีกฎหรือแนวทางควบคุมการใช้ AI สำหรับพนักงานแล้วหรือไม่',
    terms: [{ key: 'policy', match: 'แนวทางควบคุมการใช้ AI' }],
    helper: 'นับเฉพาะสิ่งที่พนักงานรู้และปฏิบัติจริง ไม่ใช่เพียงความตั้งใจ',
    options: [
      { id: 'written', label: 'มีนโยบายเป็นลายลักษณ์อักษร และอบรมแล้ว', detail: 'พนักงานลงนามรับทราบ และมีผู้รับผิดชอบชัดเจน', points: {} },
      { id: 'informal', label: 'มีแนวทางแบบไม่เป็นทางการ', detail: 'บอกกันปากเปล่าหรือในกลุ่มแชต', points: { governance: 4 }, flag: 'กติกาการใช้ AI ยังไม่เป็นลายลักษณ์อักษร' },
      { id: 'drafting', label: 'กำลังร่าง', detail: 'เริ่มคุยกันแล้วแต่ยังไม่ได้ประกาศใช้', points: { governance: 6 }, flag: 'ยังไม่มีนโยบาย AI ที่ประกาศใช้' },
      { id: 'none', label: 'ยังไม่มีเลย', detail: 'พนักงานแต่ละคนใช้ตามดุลยพินิจของตัวเอง', points: { governance: 10 }, flag: 'ไม่มีกฎหรือผู้รับผิดชอบการใช้ AI ในองค์กร' },
    ],
  },
]

export const DIMENSIONS: { key: DimensionKey; label: string; thai: string; weight: number }[] = [
  { key: 'privacy', label: 'Data Privacy (PDPA)', thai: 'ความเป็นส่วนตัวของข้อมูล', weight: 0.35 },
  { key: 'ip', label: 'IP & Copyright', thai: 'ทรัพย์สินทางปัญญาและลิขสิทธิ์', weight: 0.2 },
  { key: 'accuracy', label: 'Accuracy & Hallucination', thai: 'ความถูกต้องของผลลัพธ์', weight: 0.2 },
  { key: 'governance', label: 'Internal Governance', thai: 'การกำกับดูแลภายใน', weight: 0.25 },
]

export const TIERS: Record<Tier, { code: string; thai: string; summary: string }> = {
  minimal: { code: 'MINIMAL RISK', thai: 'ความเสี่ยงต่ำ', summary: 'การใช้ AI ปัจจุบันอยู่ในขอบเขตที่ควบคุมได้' },
  limited: { code: 'LIMITED RISK', thai: 'ความเสี่ยงจำกัด', summary: 'มีช่องโหว่บางจุดที่ควรปิดก่อนขยายการใช้งาน' },
  high: { code: 'HIGH RISK', thai: 'ความเสี่ยงสูง', summary: 'มีโอกาสละเมิดกฎหมายและสร้างความเสียหายต่อลูกค้าอย่างมีนัยสำคัญ' },
  unacceptable: { code: 'UNACCEPTABLE RISK', thai: 'ความเสี่ยงที่ยอมรับไม่ได้', summary: 'ควรหยุดการใช้งานที่เกี่ยวข้องทันทีจนกว่าจะมีมาตรการควบคุม' },
}

export interface RiskResult {
  score: number
  tier: Tier
  dimensions: Record<DimensionKey, number>
  flags: Flag[]
  escalation?: string
  answers: Answers
}

const sum = (a: Points, b: Points): Points => {
  const out: Points = { ...a }
  for (const k of Object.keys(b) as DimensionKey[]) out[k] = (out[k] ?? 0) + (b[k] ?? 0)
  return out
}

const maxPoints = (): Points => {
  let total: Points = {}
  for (const q of QUESTIONS) {
    const lists = q.sizeOptions ? [q.options, q.sizeOptions] : [q.options]
    for (const list of lists) {
      const best: Points = {}
      for (const o of list) for (const k of Object.keys(o.points) as DimensionKey[]) best[k] = Math.max(best[k] ?? 0, o.points[k] ?? 0)
      total = sum(total, best)
    }
  }
  return total
}

const MAX = maxPoints()

const dimensionOf = (q: QuestionId | 'size'): DimensionKey => {
  switch (q) {
    case 'customerData':
    case 'sensitiveData':
      return 'privacy'
    case 'humanReview':
      return 'accuracy'
    case 'copyright':
      return 'ip'
    case 'business':
      return 'privacy'
    default:
      return 'governance'
  }
}

export const tierFor = (score: number): Tier =>
  score >= 80 ? 'unacceptable' : score >= 55 ? 'high' : score >= 30 ? 'limited' : 'minimal'

/**
 * Deterministic rule-based scoring.
 * Each answer adds points to the four dimensions; a dimension score is its points over the
 * most it could reach, as 0 to 100. The overall score is a weighted mean, then two escalation
 * rules lift the floor where a combination of answers is worse than its parts.
 */
export function calculateRiskScore(answers: Answers): RiskResult {
  let pts: Points = {}
  const flags: Flag[] = []

  for (const q of QUESTIONS) {
    const chosen = q.options.find((o) => o.id === answers[q.id])
    if (chosen) {
      pts = sum(pts, chosen.points)
      if (chosen.flag) {
        const dim = q.id === 'business' ? (chosen.id === 'agency' || chosen.id === 'software' ? 'ip' : 'privacy') : dimensionOf(q.id)
        flags.push({ dimension: dim, text: chosen.flag })
      }
    }
    if (q.sizeOptions) {
      const size = q.sizeOptions.find((o) => o.id === answers.size)
      if (size) {
        pts = sum(pts, size.points)
        if (size.flag) flags.push({ dimension: 'governance', text: size.flag })
      }
    }
  }

  // Answers that weaken human oversight also weaken governance, and say so.
  if (answers.humanReview === 'mostly' || answers.humanReview === 'automated') {
    flags.push({ dimension: 'governance', text: 'ไม่มีขั้นตอนอนุมัติผลงานจาก AI ก่อนถึงมือลูกค้า' })
  }
  if (answers.customerData === 'regular' || answers.customerData === 'unsure') {
    flags.push({ dimension: 'governance', text: 'ไม่มีการคัดกรองเครื่องมือ AI ที่พนักงานใช้กับข้อมูลลูกค้า' })
  }

  const dimensions = {} as Record<DimensionKey, number>
  for (const d of DIMENSIONS) {
    const max = MAX[d.key] ?? 1
    dimensions[d.key] = Math.round(((pts[d.key] ?? 0) / max) * 100)
  }

  let raw = DIMENSIONS.reduce((acc, d) => acc + dimensions[d.key] * d.weight, 0)
  let escalation: string | undefined

  const sensitiveInUse = answers.sensitiveData === 'sometimes' || answers.sensitiveData === 'regular'
  if (answers.humanReview === 'automated' && sensitiveInUse) {
    raw = Math.max(raw, 82)
    escalation = 'ใช้ AI ตัดสินใจเรื่องที่กระทบบุคคลโดยอัตโนมัติ ร่วมกับข้อมูลอ่อนไหว จึงจัดเป็นระดับที่ยอมรับไม่ได้'
  } else if (answers.customerData === 'regular' && answers.sensitiveData === 'regular') {
    raw = Math.max(raw, 60)
    escalation = 'ข้อมูลลูกค้าและข้อมูลอ่อนไหวถูกส่งเข้า AI สาธารณะเป็นประจำ จึงยกระดับเป็นความเสี่ยงสูงขั้นต่ำ'
  }

  const score = Math.min(100, Math.round(raw))
  return { score, tier: tierFor(score), dimensions, flags, escalation, answers }
}

export const isComplete = (a: Answers) => QUESTIONS.every((q) => a[q.id]) && Boolean(a.size)

/** The demo case: an online shop of 11 to 50 people with no AI rules yet. */
export const DEMO_ANSWERS: Answers = {
  business: 'ecommerce',
  size: 'sm',
  customerData: 'regular',
  sensitiveData: 'sometimes',
  humanReview: 'mostly',
  copyright: 'sometimes',
  governance: 'none',
}

/* ---------------- Remediation and grounded citations ---------------- */

export interface Citation {
  source: string
  article: string
  excerpt: string
  relevance: string
}

export interface Remediation {
  id: string
  horizon: 'quick' | 'long'
  dimension: DimensionKey
  title: string
  detail: string
  citations: Citation[]
  applies: (r: RiskResult) => boolean
}

const PDPA = 'พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562'
const COPYRIGHT = 'พ.ร.บ. ลิขสิทธิ์ พ.ศ. 2537'
const ETDA = 'แนวทางการประยุกต์ใช้ธรรมาภิบาล AI สำหรับองค์กร (ETDA)'
const EUAI = 'EU AI Act (Regulation (EU) 2024/1689)'

const a = (r: RiskResult) => r.answers

export const REMEDIATIONS: Remediation[] = [
  {
    id: 'optout',
    horizon: 'quick',
    dimension: 'privacy',
    title: 'ปิด Chat History และการนำข้อมูลไปเทรนในบัญชี AI ทุกบัญชีที่ใช้ทำงาน',
    detail: 'ส่งขั้นตอนการตั้งค่าให้พนักงานวันนี้ และขอภาพหน้าจอยืนยันจากทุกคนภายในสิ้นสัปดาห์',
    citations: [
      { source: PDPA, article: 'มาตรา 37 (1)', excerpt: 'ผู้ควบคุมข้อมูลส่วนบุคคลต้องจัดให้มีมาตรการรักษาความมั่นคงปลอดภัยที่เหมาะสม เพื่อป้องกันการสูญหาย เข้าถึง ใช้ เปลี่ยนแปลง แก้ไข หรือเปิดเผยข้อมูลส่วนบุคคลโดยมิชอบ', relevance: 'การปล่อยให้ผู้ให้บริการ AI เก็บบทสนทนาไว้เทรนโมเดล คือการเปิดทางให้ข้อมูลลูกค้าอยู่นอกการควบคุมของบริษัท' },
      { source: PDPA, article: 'มาตรา 28', excerpt: 'การส่งหรือโอนข้อมูลส่วนบุคคลไปยังต่างประเทศ ประเทศปลายทางต้องมีมาตรฐานการคุ้มครองข้อมูลส่วนบุคคลที่เพียงพอ เว้นแต่เข้าข้อยกเว้นตามที่กฎหมายกำหนด', relevance: 'บริการ AI สาธารณะส่วนใหญ่ประมวลผลบนเซิร์ฟเวอร์นอกประเทศไทย' },
    ],
    applies: (r) => ['sometimes', 'regular', 'unsure'].includes(a(r).customerData ?? ''),
  },
  {
    id: 'mask',
    horizon: 'quick',
    dimension: 'privacy',
    title: 'ลบหรือแทนข้อมูลระบุตัวตนก่อนวางข้อความลงใน AI ทุกครั้ง',
    detail: 'แทนชื่อด้วย [ลูกค้า A] ตัดเบอร์โทร อีเมล และเลขคำสั่งซื้อออก ให้ AI ทำงานกับโครงเรื่อง ไม่ใช่ตัวบุคคล',
    citations: [
      { source: PDPA, article: 'มาตรา 24', excerpt: 'ห้ามมิให้ผู้ควบคุมข้อมูลส่วนบุคคลทำการเก็บรวบรวมข้อมูลส่วนบุคคลโดยไม่ได้รับความยินยอมจากเจ้าของข้อมูล เว้นแต่เข้าฐานทางกฎหมายอื่น เช่น เพื่อปฏิบัติตามสัญญา หรือเพื่อประโยชน์โดยชอบด้วยกฎหมาย', relevance: 'ลูกค้าให้ข้อมูลไว้เพื่อสั่งซื้อและจัดส่ง ไม่ได้ยินยอมให้ส่งต่อไปยังผู้ให้บริการ AI' },
      { source: PDPA, article: 'มาตรา 27', excerpt: 'ห้ามมิให้ใช้หรือเปิดเผยข้อมูลส่วนบุคคลนอกเหนือจากวัตถุประสงค์ที่ได้แจ้งไว้ต่อเจ้าของข้อมูล โดยไม่ได้รับความยินยอม', relevance: 'การนำแชตลูกค้าไปให้ AI ภายนอกวิเคราะห์อาจเกินวัตถุประสงค์ที่แจ้งไว้ในประกาศความเป็นส่วนตัว' },
    ],
    applies: (r) => !['never', 'enterprise', undefined].includes(a(r).customerData) || a(r).sensitiveData === 'masked',
  },
  {
    id: 'ban-sensitive',
    horizon: 'quick',
    dimension: 'privacy',
    title: 'ห้ามอัปโหลดบัตรประชาชน ข้อมูลสุขภาพ และเอกสารการเงินของลูกค้าลงใน AI สาธารณะ',
    detail: 'ประกาศเป็นข้อห้ามทันที จนกว่าบริษัทจะใช้เครื่องมือที่มีสัญญาประมวลผลข้อมูลและขอความยินยอมได้ครบ',
    citations: [
      { source: PDPA, article: 'มาตรา 26', excerpt: 'ห้ามมิให้เก็บรวบรวมข้อมูลส่วนบุคคลเกี่ยวกับเชื้อชาติ ศาสนา ข้อมูลสุขภาพ ข้อมูลชีวภาพ ประวัติอาชญากรรม และข้อมูลอ่อนไหวอื่น โดยไม่ได้รับความยินยอมโดยชัดแจ้งจากเจ้าของข้อมูล เว้นแต่เข้าข้อยกเว้นตามกฎหมาย', relevance: 'ข้อมูลสุขภาพที่ส่งให้ AI อ่านเข้าข่ายข้อมูลอ่อนไหวโดยตรง' },
      { source: PDPA, article: 'มาตรา 37 (4)', excerpt: 'ผู้ควบคุมข้อมูลส่วนบุคคลต้องแจ้งเหตุการละเมิดข้อมูลส่วนบุคคลแก่สำนักงานคณะกรรมการคุ้มครองข้อมูลส่วนบุคคลภายใน 72 ชั่วโมงนับแต่ทราบเหตุ เว้นแต่การละเมิดนั้นไม่มีความเสี่ยงที่จะกระทบสิทธิของบุคคล', relevance: 'สำเนาบัตรประชาชนหรือรายการเดินบัญชีที่รั่วไหลถือเป็นเหตุละเมิดที่มีความเสี่ยงสูง' },
    ],
    applies: (r) => ['sometimes', 'regular'].includes(a(r).sensitiveData ?? ''),
  },
  {
    id: 'review',
    horizon: 'quick',
    dimension: 'accuracy',
    title: 'กำหนดให้หัวหน้างานตรวจทุกงานที่ AI ช่วยทำ ก่อนส่งถึงลูกค้า',
    detail: 'เริ่มจากงานที่ส่งออกนอกบริษัท เช่น คำตอบแชต ใบเสนอราคา และบทความ ผู้ตรวจลงชื่อกำกับในระบบงาน',
    citations: [
      { source: EUAI, article: 'Article 14', excerpt: 'ระบบ AI ความเสี่ยงสูงต้องออกแบบให้มนุษย์กำกับดูแลได้อย่างมีประสิทธิผลระหว่างการใช้งาน รวมถึงสามารถตัดสินใจไม่ใช้ แทนที่ หรือกลับคำตัดสินของระบบได้', relevance: 'แม้ธุรกิจไทยไม่อยู่ใต้กฎหมายนี้โดยตรง หลักการกำกับดูแลโดยมนุษย์เป็นมาตรฐานสากลที่ลูกค้าต่างประเทศคาดหวัง' },
      { source: ETDA, article: 'หลักความรับผิดชอบ (Accountability)', excerpt: 'องค์กรควรกำหนดผู้รับผิดชอบผลลัพธ์ของ AI อย่างชัดเจน และมีกระบวนการตรวจสอบก่อนนำผลไปใช้ในงานที่กระทบผู้อื่น', relevance: 'การตรวจก่อนส่งทำให้มีผู้รับผิดชอบหากข้อมูลผิดพลาด' },
    ],
    applies: (r) => ['important', 'mostly', 'automated'].includes(a(r).humanReview ?? ''),
  },
  {
    id: 'inventory',
    horizon: 'quick',
    dimension: 'governance',
    title: 'สำรวจเครื่องมือ AI ที่พนักงานใช้อยู่จริงภายใน 1 สัปดาห์',
    detail: 'แบบสอบถามสั้น 5 ข้อ: ใช้เครื่องมืออะไร ใช้กับงานไหน ใช้บัญชีใคร ใส่ข้อมูลอะไร และจ่ายเงินเองหรือไม่',
    citations: [
      { source: ETDA, article: 'การจัดทำบัญชีรายการระบบ AI', excerpt: 'องค์กรควรรู้ว่ามีการใช้ระบบ AI ใดบ้าง ใช้ในกระบวนการใด และใช้ข้อมูลประเภทใด เพื่อเป็นฐานของการประเมินและจัดการความเสี่ยง', relevance: 'Shadow AI จัดการไม่ได้จนกว่าจะมองเห็น' },
    ],
    applies: (r) => a(r).governance !== 'written' || a(r).customerData === 'unsure',
  },
  {
    id: 'copyright-check',
    horizon: 'quick',
    dimension: 'ip',
    title: 'ตรวจภาพและโค้ดจาก AI ก่อนใช้เชิงพาณิชย์ทุกชิ้น',
    detail: 'ภาพ: ค้นหาภาพย้อนกลับเพื่อหางานที่คล้าย โค้ด: เปิดตัวกรองที่ตัดคำแนะนำซึ่งตรงกับโค้ดสาธารณะ และสแกนสัญญาอนุญาตก่อนส่งมอบ',
    citations: [
      { source: COPYRIGHT, article: 'มาตรา 27', excerpt: 'การทำซ้ำ ดัดแปลง หรือเผยแพร่ต่อสาธารณชนซึ่งงานอันมีลิขสิทธิ์ โดยไม่ได้รับอนุญาตจากเจ้าของลิขสิทธิ์ ให้ถือว่าเป็นการละเมิดลิขสิทธิ์', relevance: 'หากภาพหรือโค้ดที่ AI สร้างคล้ายงานต้นฉบับอย่างมีนัยสำคัญ บริษัทผู้นำไปใช้เป็นผู้รับผลการละเมิด' },
    ],
    applies: (r) => ['sometimes', 'never'].includes(a(r).copyright ?? ''),
  },
  {
    id: 'policy',
    horizon: 'long',
    dimension: 'governance',
    title: 'ประกาศใช้นโยบาย AI ฉบับลายลักษณ์อักษร และให้พนักงานลงนามรับทราบ',
    detail: 'ใช้เอกสารจากเครื่องมือนี้เป็นร่างแรก ให้ผู้บริหารอนุมัติ แล้วทบทวนทุก 6 เดือน',
    citations: [
      { source: ETDA, article: 'โครงสร้างการกำกับดูแล', excerpt: 'องค์กรควรมีนโยบายและแนวปฏิบัติด้าน AI ที่ผู้บริหารให้การรับรอง กำหนดบทบาทหน้าที่ และสื่อสารให้บุคลากรเข้าใจ', relevance: 'นโยบายที่ลงนามแล้วคือหลักฐานว่าบริษัทมีมาตรการกำกับดูแลเมื่อเกิดเหตุ' },
      { source: EUAI, article: 'Article 4', excerpt: 'ผู้ให้บริการและผู้ใช้งานระบบ AI ต้องดำเนินมาตรการให้บุคลากรที่ใช้ระบบ AI มีความรู้ความเข้าใจด้าน AI ในระดับที่เพียงพอ', relevance: 'สำคัญสำหรับ SMEs ที่รับงานจากลูกค้าในสหภาพยุโรป' },
    ],
    applies: (r) => a(r).governance !== 'written',
  },
  {
    id: 'enterprise',
    horizon: 'long',
    dimension: 'privacy',
    title: 'ย้ายการใช้งานไปที่ AI แบบองค์กรที่มีสัญญาประมวลผลข้อมูล',
    detail: 'เลือกแพ็กเกจ Team หรือ Enterprise ที่ระบุในสัญญาว่าไม่นำข้อมูลไปเทรน ระบุระยะเวลาเก็บข้อมูล และให้ผู้ดูแลระบบตรวจสอบการใช้งานได้',
    citations: [
      { source: PDPA, article: 'มาตรา 40', excerpt: 'ผู้ประมวลผลข้อมูลส่วนบุคคลต้องดำเนินการตามคำสั่งของผู้ควบคุมข้อมูลเท่านั้น และผู้ควบคุมข้อมูลต้องจัดให้มีข้อตกลงกับผู้ประมวลผลเพื่อควบคุมให้ปฏิบัติตามกฎหมาย', relevance: 'บัญชีส่วนตัวไม่มีข้อตกลงนี้ บัญชีองค์กรมีสัญญาประมวลผลข้อมูล (DPA) รองรับ' },
    ],
    applies: (r) => ['sometimes', 'regular', 'unsure'].includes(a(r).customerData ?? ''),
  },
  {
    id: 'ropa',
    horizon: 'long',
    dimension: 'privacy',
    title: 'บันทึกกิจกรรมการประมวลผลข้อมูลที่เกี่ยวกับ AI และประเมินผลกระทบ',
    detail: 'เพิ่มรายการการใช้ AI ลงในบันทึกรายการ (ROPA) ระบุประเภทข้อมูล ฐานทางกฎหมาย ผู้ให้บริการ และประเทศที่ประมวลผล',
    citations: [
      { source: PDPA, article: 'มาตรา 39', excerpt: 'ผู้ควบคุมข้อมูลส่วนบุคคลต้องบันทึกรายการการประมวลผลข้อมูล เช่น ข้อมูลที่เก็บ วัตถุประสงค์ ระยะเวลาเก็บรักษา และมาตรการรักษาความปลอดภัย เพื่อให้ตรวจสอบได้', relevance: 'การใช้ AI กับข้อมูลลูกค้าเป็นกิจกรรมการประมวลผลที่ต้องปรากฏในบันทึก' },
    ],
    applies: (r) => r.dimensions.privacy >= 50,
  },
  {
    id: 'dpo',
    horizon: 'long',
    dimension: 'governance',
    title: 'แต่งตั้งผู้รับผิดชอบด้านข้อมูลและการใช้ AI อย่างเป็นทางการ',
    detail: 'กำหนดชื่อบุคคล อำนาจอนุมัติเครื่องมือใหม่ และช่องทางรับแจ้งเหตุจากพนักงาน',
    citations: [
      { source: PDPA, article: 'มาตรา 41', excerpt: 'ผู้ควบคุมข้อมูลต้องแต่งตั้งเจ้าหน้าที่คุ้มครองข้อมูลส่วนบุคคล (DPO) เมื่อกิจกรรมหลักต้องติดตามข้อมูลส่วนบุคคลเป็นจำนวนมากอย่างสม่ำเสมอ หรือมีการประมวลผลข้อมูลอ่อนไหวเป็นกิจกรรมหลัก', relevance: 'แม้ยังไม่ถึงเกณฑ์บังคับ การมีผู้รับผิดชอบชัดเจนช่วยให้นโยบายถูกบังคับใช้จริง' },
    ],
    applies: (r) => r.dimensions.governance >= 50 || a(r).sensitiveData === 'regular',
  },
  {
    id: 'automated',
    horizon: 'long',
    dimension: 'accuracy',
    title: 'ยุติการใช้ AI ตัดสินใจเรื่องที่กระทบบุคคลโดยอัตโนมัติ',
    detail: 'ให้ AI เป็นผู้จัดลำดับหรือให้ความเห็นเท่านั้น คนเป็นผู้ตัดสิน บันทึกเหตุผล และเปิดช่องให้ผู้ได้รับผลกระทบขอทบทวน',
    citations: [
      { source: EUAI, article: 'Article 6 และ Annex III', excerpt: 'ระบบ AI ที่ใช้คัดเลือกผู้สมัครงาน ประเมินพนักงาน หรือประเมินความน่าเชื่อถือทางเครดิตของบุคคล จัดเป็นระบบ AI ความเสี่ยงสูงซึ่งมีหน้าที่ต้องปฏิบัติเข้มงวด', relevance: 'การตัดสินใจลักษณะนี้คือกลุ่มที่กฎหมายสากลกำกับเข้มที่สุด' },
    ],
    applies: (r) => a(r).humanReview === 'automated',
  },
  {
    id: 'ip-register',
    horizon: 'long',
    dimension: 'ip',
    title: 'ระบุการใช้ AI ในสัญญากับลูกค้า และทำทะเบียนผลงานที่ AI ช่วยสร้าง',
    detail: 'เพิ่มข้อสัญญาเรื่องสิทธิในผลงานที่ใช้ AI ช่วย และเก็บบันทึกว่าผลงานใดมีส่วนที่ AI สร้าง ใช้เครื่องมือใด และคนแก้ไขส่วนใด',
    citations: [
      { source: COPYRIGHT, article: 'มาตรา 6', excerpt: 'งานอันมีลิขสิทธิ์ได้แก่งานสร้างสรรค์ประเภทวรรณกรรม ศิลปกรรม และงานอื่นตามที่กฎหมายกำหนด ซึ่งผู้สร้างสรรค์ได้สร้างสรรค์ขึ้น', relevance: 'ข้อสังเกต: งานที่ AI สร้างโดยไม่มีการสร้างสรรค์ของมนุษย์ยังไม่ชัดเจนว่าจะได้รับความคุ้มครองหรือไม่ บริษัทจึงอาจส่งมอบสิทธิที่ตนไม่มีให้ลูกค้า' },
      { source: EUAI, article: 'Article 50', excerpt: 'ผู้ใช้งานระบบ AI ที่สร้างหรือดัดแปลงภาพ เสียง หรือวิดีโอให้เหมือนจริง (Deepfake) ต้องเปิดเผยว่าเนื้อหานั้นสร้างหรือดัดแปลงโดย AI', relevance: 'หลักความโปร่งใสที่ลูกค้าแบรนด์ระดับสากลเริ่มกำหนดในสัญญา' },
    ],
    applies: (r) => r.dimensions.ip >= 40,
  },
  {
    id: 'training',
    horizon: 'long',
    dimension: 'governance',
    title: 'อบรมพนักงานเรื่องการใช้ AI อย่างรับผิดชอบทุก 6 เดือน',
    detail: 'หลักสูตร 60 นาที: ข้อมูลสีเขียว เหลือง แดง การตรวจผลลัพธ์ และวิธีรายงานเหตุ พร้อมแบบทดสอบสั้น',
    citations: [
      { source: EUAI, article: 'Article 4', excerpt: 'ผู้ให้บริการและผู้ใช้งานระบบ AI ต้องดำเนินมาตรการให้บุคลากรที่ใช้ระบบ AI มีความรู้ความเข้าใจด้าน AI ในระดับที่เพียงพอ', relevance: 'ความรู้ของพนักงานคือมาตรการที่ถูกที่สุดในการลดความเสี่ยงทั้งสี่ด้าน' },
    ],
    applies: (r) => r.dimensions.governance >= 30,
  },
]

export const remediationsFor = (r: RiskResult) => REMEDIATIONS.filter((m) => m.applies(r))

export const levelOf = (score: number): Tier => tierFor(score)

export const optionLabel = (q: QuestionId | 'size', id?: string) => {
  const question = QUESTIONS.find((x) => x.id === (q === 'size' ? 'business' : q))
  const list = q === 'size' ? question?.sizeOptions : question?.options
  return list?.find((o) => o.id === id)?.label
}
