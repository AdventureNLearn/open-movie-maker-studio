import { RouterProvider } from 'react-router-dom'
import { StudioProvider } from './StudioContext'
import { router } from './routes'

export function App() {
  return (
    <StudioProvider>
      <RouterProvider router={router} />
    </StudioProvider>
  )
}