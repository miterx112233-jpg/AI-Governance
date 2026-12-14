import { TIERS, type Tier } from '../lib/assessment'

export const TIER_TEXT: Record<Tier, string> = {
  minimal: 'text-low bg-low-bg',
  limited: 'text-mid bg-mid-bg',
  high: 'text-high bg-high-bg',
  unacceptable: 'text-crit bg-crit-bg',
}

export const TIER_FILL: Record<Tier, string> = {
  minimal: 'bg-low',
  limited: 'bg-mid',
  high: 'bg-high',
  unacceptable: 'bg-crit',
}

/** The tier as the brief writes it, set at reading size so it is a statement, not a tag. */
export function TierBadge({ tier, size = 'lg' }: { tier: Tier; size?: 'lg' | 'sm' }) {
  const t = TIERS[tier]
  if (size === 'sm') {
    return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-sm font-medium ${TIER_TEXT[tier]}`}>{t.thai}</span>
  }
  return (
    <span className={`inline-flex items-center gap-3 rounded-full px-4 py-1.5 ${TIER_TEXT[tier]}`}>
      <span className="num text-lg font-semibold">{t.code}</span>
      <span className="text-base font-medium">{t.thai}</span>
    </span>
  )
}

export function ScoreBar({ value, tier, label }: { value: number; tier: Tier; label: string }) {
  return (
    <div className="bar" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={value} aria-label={label}>
      <span className={TIER_FILL[tier]} style={{ transform: `scaleX(${value / 100})` }} />
    </div>
  )
}
