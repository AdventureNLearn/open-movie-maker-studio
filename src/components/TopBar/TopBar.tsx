import type { Ref } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { getCompanionLabel, getCompanionState } from '../../services/engine/companionStatus'
import { StatusBadge } from '../StatusBadge/StatusBadge'
import styles from './TopBar.module.css'

const TITLES: Record<string, string> = {
  '/': 'Dashboard',
  '/projects': 'Projects',
  '/scenes': 'Scenes & Shots',
  '/assets': 'Asset Library',
  '/timeline': 'Timeline',
  '/render': 'Render Studio',
  '/qc': 'Quality Control',
  '/settings': 'Settings',
}

export function TopBar({
  onMenuClick,
  menuRef,
  navOpen,
}: {
  onMenuClick: () => void
  menuRef?: Ref<HTMLButtonElement>
  navOpen?: boolean
}) {
  const location = useLocation()
  const section = TITLES[location.pathname] ?? 'Studio'
  const companion = getCompanionState()

  return (
    <header className={styles.topbar}>
      <button
        ref={menuRef}
        type="button"
        className={styles.menuBtn}
        onClick={onMenuClick}
        aria-label="Open navigation"
        aria-expanded={navOpen ?? false}
        aria-controls="primary-sidebar"
      >
        Menu
      </button>
      <p className={styles.breadcrumb}>
        Open Movie Maker Studio / <strong>{section}</strong>
      </p>
      <div className={styles.status}>
        <StatusBadge label={`Companion: ${getCompanionLabel(companion)}`} tone="warning" />
        <Link to="/settings">Settings</Link>
      </div>
    </header>
  )
}