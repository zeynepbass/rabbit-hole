import { QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import type { ReactElement } from 'react'
import { createMemoryRouter, RouterProvider, type RouteObject } from 'react-router'
import { createQueryClient } from '@/app/providers'
import { TooltipProvider } from '@/components/ui/tooltip'

export function renderRoutes(routes: RouteObject[], initialPath: string) {
  const client = createQueryClient()
  client.setDefaultOptions({ queries: { ...client.getDefaultOptions().queries, retry: false } })
  const router = createMemoryRouter(routes, { initialEntries: [initialPath] })
  const result = render(
    <QueryClientProvider client={client}>
      <TooltipProvider>
        <RouterProvider router={router} />
      </TooltipProvider>
    </QueryClientProvider>,
  )
  return { ...result, router, client }
}

export function renderPage(element: ReactElement, path = '/') {
  return renderRoutes([{ path, element }, { path: '*', element: <p>başka sayfa</p> }], path)
}
