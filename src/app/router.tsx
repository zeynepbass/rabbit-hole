import { createBrowserRouter } from 'react-router'
import { PageLoader } from '@/components/molecules/PageLoader'
import { AppLayout } from '@/components/organisms/AppLayout'
import { RedirectIfAuthed, RequireAuth } from '@/features/auth/RequireAuth'
import { NotFoundPage, RouteErrorPage } from './NotFoundPage'

export const router = createBrowserRouter([
  {
    errorElement: <RouteErrorPage />,
    hydrateFallbackElement: <PageLoader />,
    children: [
      { path: '/', lazy: () => import('@/features/landing/LandingPage').then((m) => ({ Component: m.LandingPage })) },
      {
        element: <RedirectIfAuthed />,
        children: [
          { path: '/login', lazy: () => import('@/features/auth/LoginPage').then((m) => ({ Component: m.LoginPage })) },
          { path: '/register', lazy: () => import('@/features/auth/RegisterPage').then((m) => ({ Component: m.RegisterPage })) },
          { path: '/forgot-password', lazy: () => import('@/features/auth/ForgotPasswordPage').then((m) => ({ Component: m.ForgotPasswordPage })) },
        ],
      },
      { path: '/reset-password', lazy: () => import('@/features/auth/ResetPasswordPage').then((m) => ({ Component: m.ResetPasswordPage })) },
      {
        element: <RequireAuth />,
        children: [
          { path: '/app/maps/:mapId', lazy: () => import('@/features/knowledge-graph/KnowledgeGraphPage').then((m) => ({ Component: m.KnowledgeGraphPage })) },
          {
            path: '/app',
            element: <AppLayout />,
            children: [
              { index: true, lazy: () => import('@/features/dashboard/DashboardPage').then((m) => ({ Component: m.DashboardPage })) },
              { path: 'profile', lazy: () => import('@/features/profile/ProfilePage').then((m) => ({ Component: m.ProfilePage })) },
              { path: 'profile/edit', lazy: () => import('@/features/profile/EditProfilePage').then((m) => ({ Component: m.EditProfilePage })) },
              { path: 'u/:username', lazy: () => import('@/features/profile/ProfilePage').then((m) => ({ Component: m.UserProfilePage })) },
              { path: 'explore', lazy: () => import('@/features/explore/ExplorePage').then((m) => ({ Component: m.ExplorePage })) },
              { path: 'topics', lazy: () => import('@/features/topics/TopicsPage').then((m) => ({ Component: m.TopicsPage })) },
              { path: 'topics/:topicId', lazy: () => import('@/features/topics/TopicDetailPage').then((m) => ({ Component: m.TopicDetailPage })) },
              { path: 'journeys', lazy: () => import('@/features/discovery/JourneysPage').then((m) => ({ Component: m.JourneysPage })) },
              { path: 'journeys/:journeyId', lazy: () => import('@/features/discovery/JourneyPage').then((m) => ({ Component: m.JourneyPage })) },
              { path: 'discover/:slug', lazy: () => import('@/features/discovery/DiscoverTopicPage').then((m) => ({ Component: m.DiscoverTopicPage })) },
              { path: 'maps', lazy: () => import('@/features/knowledge-maps/MyMapsPage').then((m) => ({ Component: m.MyMapsPage })) },
            ],
          },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
], { basename: import.meta.env.BASE_URL })
