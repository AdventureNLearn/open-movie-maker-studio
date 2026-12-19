/**
 * Public Open Movie Machine CLI contract used by the Studio adapter.
 *
 * Script names and flags match the public engine README / scripts/README.md:
 *   python3 scripts/build_episode.py --shots … --clips … --audio-manifest … --out … [--dry-run]
 *
 * Tokens `{engineRoot}` and `{projectRoot}` are placeholders. The adapter never
 * hardcodes host paths, Windows drive letters, or private repository names.
 */

export const ENGINE_PYTHON = 'python3'
export const ENGINE_BUILD_SCRIPT = 'scripts/build_episode.py'

export const DEFAULT_ENGINE_ROOT_TOKEN = '{engineRoot}'
export const DEFAULT_PROJECT_ROOT_TOKEN = '{projectRoot}'

export const DEFAULT_SHOTS_REL = 'SHOT-LIST.md'
export const DEFAULT_CLIPS_REL = 'clips'
export const DEFAULT_AUDIO_MANIFEST_REL = 'AUDIO-BUS.csv'
export const DEFAULT_AUDIO_ROOT_REL = 'audio'
export const DEFAULT_OUT_REL = 'output/episode.mp4'

export type EngineCommandKind = 'check' | 'assemble'

export type EngineCommandContext = {
  engineRootToken: string
  projectRootToken: string
  shotsRel: string
  clipsRel: string
  audioManifestRel: string
  audioRootRel: string
  outRel: string
  width: number
  height: number
  fps: number
}

export type EngineCommand = {
  kind: EngineCommandKind
  /** Argument array for execFile/spawn (never a shell string). */
  argv: readonly string[]
  /** Working directory token; substitute a real engine clone locally. */
  cwdToken: string
  /** Human-readable display form of the same argv (posix separators). */
  display: string
}

export function posixJoin(root: string, rel: string): string {
  const left = root.replace(/\/+$/, '')
  const right = rel.replace(/^\/+/, '')
  if (!left) return right
  if (!right) return left
  return `${left}/${right}`
}

export function quoteArg(value: string): string {
  if (/^[A-Za-z0-9_./{}:=+-]+$/.test(value)) return value
  return `'${value.replace(/'/g, `'\\''`)}'`
}

export function formatArgv(argv: readonly string[]): string {
  return argv.map(quoteArg).join(' ')
}

export function defaultCommandContext(
  partial?: Partial<EngineCommandContext>,
): EngineCommandContext {
  const defaults: EngineCommandContext = {
    engineRootToken: DEFAULT_ENGINE_ROOT_TOKEN,
    projectRootToken: DEFAULT_PROJECT_ROOT_TOKEN,
    shotsRel: DEFAULT_SHOTS_REL,
    clipsRel: DEFAULT_CLIPS_REL,
    audioManifestRel: DEFAULT_AUDIO_MANIFEST_REL,
    audioRootRel: DEFAULT_AUDIO_ROOT_REL,
    outRel: DEFAULT_OUT_REL,
    width: 1920,
    height: 1080,
    fps: 24,
  }
  if (!partial) return defaults
  const next = { ...defaults }
  for (const key of Object.keys(partial) as Array<keyof EngineCommandContext>) {
    const value = partial[key]
    if (value !== undefined) {
      Object.assign(next, { [key]: value })
    }
  }
  return next
}

export function buildEngineArgv(
  kind: EngineCommandKind,
  ctx: EngineCommandContext,
): EngineCommand {
  const argv: string[] = [
    ENGINE_PYTHON,
    posixJoin(ctx.engineRootToken, ENGINE_BUILD_SCRIPT),
    '--shots',
    posixJoin(ctx.projectRootToken, ctx.shotsRel),
    '--clips',
    posixJoin(ctx.projectRootToken, ctx.clipsRel),
    '--audio-manifest',
    posixJoin(ctx.projectRootToken, ctx.audioManifestRel),
    '--audio-root',
    posixJoin(ctx.projectRootToken, ctx.audioRootRel),
    '--out',
    posixJoin(ctx.projectRootToken, ctx.outRel),
    '--width',
    String(ctx.width),
    '--height',
    String(ctx.height),
    '--fps',
    String(ctx.fps),
  ]
  if (kind === 'check') {
    argv.push('--dry-run')
  }
  return {
    kind,
    argv,
    cwdToken: ctx.engineRootToken,
    display: formatArgv(argv),
  }
}
