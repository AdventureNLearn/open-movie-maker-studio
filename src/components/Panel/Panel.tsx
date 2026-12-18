import type { ReactNode } from 'react'
import styles from './Panel.module.css'

export function Panel({
  title,
  children,
  aside,
}: {
  title: string
  children: ReactNode
  aside?: ReactNode
}) {
  return (
    <section className={styles.panel} aria-labelledby={title.replace(/\s+/g, '-')}>
      <header className={styles.header}>
        <h2 id={title.replace(/\s+/g, '-')} className={styles.title}>
          {title}
        </h2>
        {aside}
      </header>
      <div className={styles.body}>{children}</div>
    </section>
  )
}