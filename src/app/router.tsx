import { createBrowserRouter, Navigate } from 'react-router'
import { AppLayout } from '@/components/organisms/AppLayout'
import { RequireAuth } from '@/features/auth/RequireAuth'
import { NotFoundPage, RouteErrorPage } from './NotFoundPage'

export const router = createBrowserRouter([
  {
    errorElement: <RouteErrorPage />,
    children: [
      { path: '/', element: <Navigate to="/app" replace /> },
      {
        element: <RequireAuth />,
        children: [
          {
            path: '/app',
            element: <AppLayout />,
            children: [{ index: true, lazy: () => import('@/features/dashboard/DashboardPage').then((m) => ({ Component: m.DashboardPage })) }],
          },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
