import { NavLink } from 'react-router-dom'
import { useStudio } from '../../app/useStudio'
import styles from './Sidebar.module.css'

const NAV = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/projects', label: 'Projects', end: false },
  { to: '/scenes', label: 'Scenes & Shots', end: false },
  { to: '/assets', label: 'Asset Library', end: false },
  { to: '/timeline', label: 'Timeline', end: false },
  { to: '/render', label: 'Render Studio', end: false },
  { to: '/qc', label: 'Quality Control', end: false },
  { to: '/settings', label: 'Settings', end: false },
] as const

export function Sidebar({ open, onNavigate }: { open: boolean; onNavigate?: () => void }) {
  const { activeProject } = useStudio()

  return (
    <aside
      id="primary-sidebar"
      className={`${styles.sidebar} ${open ? styles.sidebarOpen : ''}`}
      aria-label="Primary"
    >
      <div className={styles.brand}>
        <p className={styles.brandTitle}>Open Movie Maker Studio</p>
        <p className={styles.brandSub}>Local-first production workspace</p>
      </div>
      <nav className={styles.nav}>
        {NAV.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onNavigate}
            className={({ isActive }) =>
              `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className={styles.projectHint}>
        {activeProject ? (
          <>
            Active project: <strong>{activeProject.name}</strong>
            {activeProject.isSample ? ' (sample)' : ''}
          </>
        ) : (
          'No project selected'
        )}
      </div>
    </aside>
  )
}