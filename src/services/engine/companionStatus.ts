export type CompanionConnectionState = 'not_connected' | 'connected'

export function getCompanionState(): CompanionConnectionState {
  return 'not_connected'
}

export function getCompanionLabel(state: CompanionConnectionState): string {
  return state === 'connected' ? 'Connected' : 'Not connected'
}