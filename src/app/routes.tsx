import { createBrowserRouter } from 'react-router-dom'
import { AppShell } from '../components/AppShell/AppShell'
import { AssetsPage } from '../features/assets/AssetsPage'
import { DashboardPage } from '../features/dashboard/DashboardPage'
import { ProjectsPage } from '../features/projects/ProjectsPage'
import { QualityControlPage } from '../features/qc/QualityControlPage'
import { RenderStudioPage } from '../features/render/RenderStudioPage'
import { ScenesPage } from '../features/scenes/ScenesPage'
import { SettingsPage } from '../features/settings/SettingsPage'
import { TimelinePage } from '../features/timeline/TimelinePage'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppShell />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'projects', element: <ProjectsPage /> },
      { path: 'scenes', element: <ScenesPage /> },
      { path: 'assets', element: <AssetsPage /> },
      { path: 'timeline', element: <TimelinePage /> },
      { path: 'render', element: <RenderStudioPage /> },
      { path: 'qc', element: <QualityControlPage /> },
      { path: 'settings', element: <SettingsPage /> },
    ],
  },
])