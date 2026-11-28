import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { signInDemo } from '@/services/__tests__/helpers'
import { renderRoutes } from '@/test/render'
import { validateAvatar } from './avatar'
import { EditProfilePage } from './EditProfilePage'
import { ProfilePage, UserProfilePage } from './ProfilePage'

const routes = [
  { path: '/app/profile', element: <ProfilePage /> },
  { path: '/app/profile/edit', element: <EditProfilePage /> },
  { path: '/app/u/:username', element: <UserProfilePage /> },
]

describe('Profil', () => {
  beforeEach(signInDemo)

  it('kullanıcı profilini yayınlanmış haritalar ve geçmişle gösterir', async () => {
    renderRoutes(routes, '/app/profile')
    expect(await screen.findByRole('heading', { level: 1, name: 'Zeynep Baş' })).toBeInTheDocument()
    const published = await screen.findByRole('region', { name: 'Yayınlanan haritalar' })
    expect(await within(published).findByRole('link', { name: 'Mantar Ağları' })).toBeInTheDocument()
    expect(within(published).queryByRole('link', { name: 'Zihnin Kısayolları' })).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Keşif geçmişi' })).toBeInTheDocument()
  })

  it('profil düzenlemelerini doğrular ve kaydeder', async () => {
    renderRoutes(routes, '/app/profile/edit')
    const website = await screen.findByLabelText('Web sitesi')
    await userEvent.clear(website)
    await userEvent.type(website, 'http://ornek.com')
    await userEvent.click(screen.getByRole('button', { name: 'Kaydet' }))
    expect(await screen.findByText('Bağlantı https:// ile başlamalı.')).toBeInTheDocument()
    await userEvent.clear(website)
    const username = screen.getByLabelText('Kullanıcı adı')
    await userEvent.clear(username)
    await userEvent.type(username, 'elifyildiz')
    await userEvent.click(screen.getByRole('button', { name: 'Kaydet' }))
    expect(await screen.findByText('Bu kullanıcı adı alınmış.')).toBeInTheDocument()
    await userEvent.clear(username)
    await userEvent.type(username, 'zeynep_merak')
    await userEvent.click(screen.getByRole('button', { name: 'Kaydet' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Zeynep Baş' })).toBeInTheDocument()
    expect(screen.getByText('@zeynep_merak')).toBeInTheDocument()
  })

  it('başka bir yaratıcının açık profilini gösterir', async () => {
    renderRoutes(routes, '/app/u/elifyildiz')
    expect(await screen.findByRole('heading', { level: 1, name: 'Elif Yıldız' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Bilincin Kıyıları' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Profili düzenle' })).not.toBeInTheDocument()
  })

  it('desteklenmeyen veya çok büyük avatar dosyalarını reddeder', () => {
    expect(validateAvatar(new File(['x'], 'a.gif', { type: 'image/gif' }))).toMatch(/PNG/)
    expect(validateAvatar(new File([new Uint8Array(3 * 1024 * 1024)], 'a.png', { type: 'image/png' }))).toMatch(/2 MB/)
    expect(validateAvatar(new File(['x'], 'a.png', { type: 'image/png' }))).toBeNull()
  })
})
