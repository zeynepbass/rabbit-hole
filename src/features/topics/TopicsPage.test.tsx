import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { signInDemo } from '@/services/__tests__/helpers'
import { renderRoutes } from '@/test/render'
import { TopicDetailPage } from './TopicDetailPage'
import { TopicsPage } from './TopicsPage'

const routes = [
  { path: '/app/topics', element: <TopicsPage /> },
  { path: '/app/topics/:topicId', element: <TopicDetailPage /> },
]

describe('Konular', () => {
  beforeEach(signInDemo)

  it('arama, kategori ve favorilere göre filtreler', async () => {
    renderRoutes(routes, '/app/topics')
    expect(await screen.findByRole('link', { name: 'Karar Verme' })).toBeInTheDocument()
    await userEvent.selectOptions(screen.getByLabelText('Kategoriye göre filtrele'), 'Felsefe')
    expect(screen.queryByRole('link', { name: 'Karar Verme' })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Stoacılık' })).toBeInTheDocument()
    await userEvent.selectOptions(screen.getByLabelText('Kategoriye göre filtrele'), 'all')
    await userEvent.click(screen.getByRole('button', { name: 'Favoriler' }))
    expect(screen.getAllByRole('listitem')).toHaveLength(6)
    await userEvent.type(screen.getByRole('searchbox', { name: 'Konularda ara' }), 'zzzz')
    expect(screen.getByText('Eşleşen konu yok')).toBeInTheDocument()
  })

  it('doğrulamayla konu oluşturur', async () => {
    renderRoutes(routes, '/app/topics')
    await userEvent.click(await screen.findByRole('button', { name: 'Yeni konu' }))
    const dialog = await screen.findByRole('dialog')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Konuyu oluştur' }))
    expect(await within(dialog).findByText('Konu adı en az 2 karakter olmalı.')).toBeInTheDocument()
    await userEvent.type(within(dialog).getByLabelText('Konu adı'), 'Ayna Nöronlar')
    await userEvent.click(within(dialog).getByRole('radio', { name: 'Keşif' }))
    await userEvent.click(within(dialog).getByRole('button', { name: 'Konuyu oluştur' }))
    expect(await screen.findByRole('link', { name: 'Ayna Nöronlar' })).toBeInTheDocument()
  })

  it('detay sayfasında ilgili konuları bağlar ve bağlantıyı kaldırır', async () => {
    renderRoutes(routes, '/app/topics/tp_entropi')
    expect(await screen.findByRole('heading', { name: 'Entropi' })).toBeInTheDocument()
    expect(screen.getByText('İlişkili konular · 1')).toBeInTheDocument()
    await userEvent.selectOptions(screen.getByLabelText('Bağlanacak konu'), 'tp_kuantum')
    await userEvent.click(screen.getByRole('button', { name: 'Bağla' }))
    expect(await screen.findByText('İlişkili konular · 2')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Kuantum Dolanıklık bağlantısını kaldır' }))
    expect(await screen.findByText('İlişkili konular · 1')).toBeInTheDocument()
  })
})
