import { useCallback, useEffect, useRef, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { Sidebar } from '../Sidebar/Sidebar'
import { TopBar } from '../TopBar/TopBar'
import styles from './AppShell.module.css'

export function AppShell() {
  const [navOpen, setNavOpen] = useState(false)
  const menuRef = useRef<HTMLButtonElement>(null)

  const closeNav = useCallback(() => {
    setNavOpen(false)
    menuRef.current?.focus()
  }, [])

  useEffect(() => {
    if (!navOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeNav()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [navOpen, closeNav])

  return (
    <div className={styles.layout}>
      {navOpen ? (
        <button type="button" className={styles.overlay} aria-label="Close navigation" onClick={closeNav} />
      ) : null}
      <Sidebar open={navOpen} onNavigate={() => setNavOpen(false)} />
      <TopBar menuRef={menuRef} navOpen={navOpen} onMenuClick={() => setNavOpen(true)} />
      <main className={styles.main} id="main-content">
        <Outlet />
      </main>
    </div>
  )
}
