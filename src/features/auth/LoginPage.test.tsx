import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { resetForTests } from '@/services/db'
import { renderRoutes } from '@/test/render'
import { LoginPage } from './LoginPage'
import { RequireAuth } from './RequireAuth'
import { safeNext } from './redirect'

describe('LoginPage', () => {
  beforeEach(() => resetForTests())

  const routes = [
    { path: '/login', element: <LoginPage /> },
    { element: <RequireAuth />, children: [{ path: '/app/maps', element: <h1>Haritalarım sayfası</h1> }] },
  ]

  it('shows validation errors for empty fields', async () => {
    renderRoutes(routes, '/login')
    await userEvent.click(screen.getByRole('button', { name: 'Giriş yap' }))
    expect(await screen.findByText('E-posta adresini yaz.')).toBeInTheDocument()
    expect(screen.getByLabelText('E-posta')).toHaveAttribute('aria-invalid', 'true')
  })

  it('shows a server error for wrong credentials', async () => {
    renderRoutes(routes, '/login')
    await userEvent.type(screen.getByLabelText('E-posta'), 'demo@rabbithole.app')
    await userEvent.type(screen.getByLabelText('Şifre'), 'yanlis-sifre')
    await userEvent.click(screen.getByRole('button', { name: 'Giriş yap' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('E-posta ya da şifre hatalı.')
  })

  it('redirects to the protected page after signing in with the demo account', async () => {
    renderRoutes(routes, '/app/maps')
    await userEvent.click(await screen.findByRole('button', { name: 'Demo bilgileriyle doldur' }))
    await userEvent.click(screen.getByRole('button', { name: 'Giriş yap' }))
    expect(await screen.findByRole('heading', { name: 'Haritalarım sayfası' })).toBeInTheDocument()
  })
})

describe('safeNext', () => {
  it('only allows in-app redirects', () => {
    expect(safeNext('/app/maps')).toBe('/app/maps')
    expect(safeNext('https://evil.example')).toBe('/app')
    expect(safeNext(null)).toBe('/app')
  })
})
