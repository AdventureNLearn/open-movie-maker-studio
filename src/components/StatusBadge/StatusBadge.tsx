import styles from './StatusBadge.module.css'

type Tone = 'neutral' | 'accent' | 'warning' | 'danger'

export function StatusBadge({
  label,
  tone = 'neutral',
}: {
  label: string
  tone?: Tone
}) {
  return <span className={`${styles.badge} ${styles[tone]}`}>{label}</span>
}