import { TIERS, type RiskResult } from './assessment'

export const TOOLS = [
  { id: 'chatgpt', label: 'ChatGPT Team/Enterprise' },
  { id: 'claude', label: 'Claude Pro' },
  { id: 'gemini', label: 'Gemini Workspace' },
  { id: 'copilot', label: 'GitHub Copilot' },
] as const

export const STRICT_RULES = [
  { id: 'noIdCard', label: 'ห้ามอัปโหลดข้อมูลบัตรประชาชนลูกค้า' },
  { id: 'noTraining', label: 'บังคับปิด Chat History & Training' },
  { id: 'supervisor', label: 'ต้องมีหัวหน้างานตรวจสอบก่อนส่งลูกค้า' },
] as const

export const STEWARD_ROLES = [
  { id: 'dpo', label: 'DPO', title: 'เจ้าหน้าที่คุ้มครองข้อมูลส่วนบุคคล (DPO)' },
  { id: 'hr', label: 'HR', title: 'ผู้จัดการฝ่ายทรัพยากรบุคคล' },
  { id: 'manager', label: 'ผู้จัดการ', title: 'ผู้จัดการทั่วไป' },
] as const

export type ToolId = (typeof TOOLS)[number]['id']
export type RuleId = (typeof STRICT_RULES)[number]['id']
export type RoleId = (typeof STEWARD_ROLES)[number]['id']

export interface PolicyConfig {
  company: string
  tools: ToolId[]
  rules: RuleId[]
  role: RoleId
  stewardName: string
}

export const DEFAULT_CONFIG: PolicyConfig = {
  company: 'บริษัท ดิจิทัล เอสเอ็มอี จำกัด',
  tools: ['chatgpt', 'claude'],
  rules: ['noIdCard', 'noTraining', 'supervisor'],
  role: 'dpo',
  stewardName: '',
}

export interface PolicyModel {
  company: string
  docNo: string
  version: string
  effective: string
  review: string
  stewardTitle: string
  stewardName: string
  assessment?: string
  tools: string[]
  dos: string[]
  donts: string[]
  dataClasses: { level: 'green' | 'yellow' | 'red'; name: string; examples: string; rule: string }[]
}

const thaiDate = (d: Date) => d.toLocaleDateString('th-TH', { day: 'numeric', month: 'long', year: 'numeric' })

export function buildPolicy(config: PolicyConfig, result?: RiskResult, today = new Date()): PolicyModel {
  const review = new Date(today)
  review.setMonth(review.getMonth() + 6)
  const role = STEWARD_ROLES.find((r) => r.id === config.role) ?? STEWARD_ROLES[0]
  const tools = TOOLS.filter((t) => config.tools.includes(t.id)).map((t) => t.label)
  const has = (id: RuleId) => config.rules.includes(id)

  const dos: string[] = [
    tools.length
      ? `ใช้เฉพาะเครื่องมือที่บริษัทอนุมัติ ได้แก่ ${tools.join(', ')} ผ่านบัญชีที่บริษัทจัดให้เท่านั้น`
      : 'ขออนุมัติจากผู้ดูแลนโยบายก่อนใช้เครื่องมือ AI ใดๆ ในงานของบริษัท',
    'ลบหรือแทนชื่อ เบอร์โทร อีเมล และเลขคำสั่งซื้อของลูกค้าก่อนวางข้อความลงใน AI',
    'ตรวจข้อเท็จจริง ตัวเลข และแหล่งอ้างอิงในผลลัพธ์ของ AI ก่อนนำไปใช้ทุกครั้ง',
    'แจ้งผู้ดูแลนโยบายภายใน 24 ชั่วโมง เมื่อพบว่าข้อมูลลูกค้าถูกส่งเข้า AI โดยไม่ตั้งใจ',
  ]
  if (has('noTraining')) dos.splice(1, 0, 'ปิด Chat History และการนำข้อมูลไปเทรนโมเดลในทุกบัญชีที่ใช้ทำงาน ก่อนเริ่มใช้งานครั้งแรก')
  if (has('supervisor')) dos.push('ส่งงานที่ AI ช่วยทำให้หัวหน้างานตรวจและอนุมัติ ก่อนส่งถึงลูกค้าทุกครั้ง')

  const donts: string[] = [
    'ห้ามใช้บัญชี AI ส่วนตัวหรือบัญชีฟรีกับข้อมูลของบริษัทและลูกค้า',
    'ห้ามใส่รหัสผ่าน คีย์ API สัญญา หรือเอกสารลับของบริษัทลงใน AI',
    'ห้ามนำภาพ ข้อความ หรือโค้ดที่ AI สร้างไปใช้เชิงพาณิชย์โดยไม่ได้ตรวจลิขสิทธิ์',
    'ห้ามใช้ AI ตัดสินใจเรื่องที่กระทบสิทธิของลูกค้าหรือพนักงานโดยไม่มีคนทบทวน',
  ]
  if (has('noIdCard')) donts.unshift('ห้ามอัปโหลดสำเนาหรือภาพถ่ายบัตรประชาชนของลูกค้าลงในเครื่องมือ AI ทุกชนิด')
  if (!has('supervisor')) donts.push('ห้ามส่งผลลัพธ์จาก AI ถึงลูกค้าโดยไม่อ่านทวนด้วยตนเอง')

  return {
    company: config.company.trim() || 'ชื่อบริษัท',
    docNo: 'AI-POL-001',
    version: '1.0',
    effective: thaiDate(today),
    review: thaiDate(review),
    stewardTitle: role.title,
    stewardName: config.stewardName.trim(),
    assessment: result ? `${TIERS[result.tier].thai} (${result.score} จาก 100)` : undefined,
    tools,
    dos,
    donts,
    dataClasses: [
      { level: 'green', name: 'ข้อมูลสีเขียว', examples: 'ข้อมูลสาธารณะ เนื้อหาบนเว็บไซต์บริษัท ความรู้ทั่วไป ร่างงานที่ไม่มีชื่อบุคคล', rule: 'ใช้กับเครื่องมือที่อนุมัติได้ทันที' },
      { level: 'yellow', name: 'ข้อมูลสีเหลือง', examples: 'เอกสารภายใน ข้อมูลยอดขายรวม แชตลูกค้าที่ลบข้อมูลระบุตัวตนแล้ว', rule: 'ใช้ได้เฉพาะบัญชีองค์กรที่ปิดการเทรน และต้องลบข้อมูลระบุตัวตนก่อน' },
      { level: 'red', name: 'ข้อมูลสีแดง', examples: 'บัตรประชาชน ข้อมูลสุขภาพ เอกสารการเงิน รายชื่อและเบอร์โทรลูกค้า รหัสผ่าน สัญญา', rule: 'ห้ามใส่ใน AI ทุกกรณี เว้นแต่ผู้ดูแลนโยบายอนุมัติเป็นลายลักษณ์อักษร' },
    ],
  }
}
