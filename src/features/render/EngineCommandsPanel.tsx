import { useMemo, useState } from 'react'
import { useStudio } from '../../app/useStudio'
import { Panel } from '../../components/Panel/Panel'
import { StatusBadge } from '../../components/StatusBadge/StatusBadge'
import { engineAdapter, type EngineRunResult } from '../../services/engine/engineAdapter'
import styles from './EngineCommandsPanel.module.css'

export function EngineCommandsPanel() {
  const { cutManifest, renderSettings } = useStudio()
  const [copied, setCopied] = useState<'check' | 'assemble' | null>(null)
  const [runResult, setRunResult] = useState<EngineRunResult | null>(null)

  const plan = useMemo(() => {
    if (!cutManifest || !renderSettings) return null
    return engineAdapter.createPlan({
      manifest: cutManifest,
      resolution: renderSettings.resolution,
    })
  }, [cutManifest, renderSettings])

  const copy = async (kind: 'check' | 'assemble') => {
    if (!plan) return
    const text = kind === 'check' ? plan.check.display : plan.assemble.display
    try {
      await navigator.clipboard.writeText(text)
      setCopied(kind)
    } catch {
      setCopied(null)
    }
  }

  const run = (kind: 'check' | 'assemble') => {
    if (!cutManifest || !renderSettings) return
    const input = { manifest: cutManifest, resolution: renderSettings.resolution }
    setRunResult(kind === 'check' ? engineAdapter.runCheck(input) : engineAdapter.runAssemble(input))
  }

  return (
    <Panel title="Open Movie Machine commands">
      <div className={styles.stack}>
        <p className={styles.muted}>
          Commands use placeholder roots <code>{'{engineRoot}'}</code> and <code>{'{projectRoot}'}</code>. They never
          embed host paths. Check is <code>build_episode.py --dry-run</code>; assembly is the same command without
          <code>--dry-run</code>. Studio does not execute them until a local companion is connected.
        </p>
        {!plan ? (
          <p className={styles.muted}>Load a valid CUTS.csv on Timeline to generate engine commands.</p>
        ) : (
          <>
            <CommandBlock
              title="Check (dry-run)"
              command={plan.check.display}
              copied={copied === 'check'}
              onCopy={() => void copy('check')}
            />
            <CommandBlock
              title="Assembly"
              command={plan.assemble.display}
              copied={copied === 'assemble'}
              onCopy={() => void copy('assemble')}
            />
            <div className={styles.actions}>
              <button type="button" onClick={() => run('check')}>
                Validate via adapter (check)
              </button>
              <button type="button" onClick={() => run('assemble')}>
                Validate via adapter (assemble)
              </button>
            </div>
            {runResult ? (
              <p className={styles.result} role="status">
                <StatusBadge label="Not connected" tone="warning" /> {runResult.message}
              </p>
            ) : null}
            <details>
              <summary>Generated SHOT-LIST.md (from CUTS.csv)</summary>
              <pre className={styles.shotList}>{plan.shotListMarkdown}</pre>
            </details>
          </>
        )}
      </div>
    </Panel>
  )
}

function CommandBlock({
  title,
  command,
  copied,
  onCopy,
}: {
  title: string
  command: string
  copied: boolean
  onCopy: () => void
}) {
  return (
    <div className={styles.commandBlock}>
      <div className={styles.commandHeader}>
        <strong>{title}</strong>
        <button type="button" onClick={onCopy}>
          {copied ? 'Copied' : 'Copy command'}
        </button>
      </div>
      <pre className={styles.command}>
        <code>{command}</code>
      </pre>
    </div>
  )
}
