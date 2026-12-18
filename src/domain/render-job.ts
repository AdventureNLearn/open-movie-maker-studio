export type RenderJobStatus = 'queued' | 'running' | 'succeeded' | 'failed' | 'cancelled'

export type RenderJob = {
  id: string
  projectId: string
  status: RenderJobStatus
}