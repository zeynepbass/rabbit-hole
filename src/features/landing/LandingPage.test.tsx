import { screen } from '@testing-library/react'
import { renderPage } from '@/test/render'
import { LandingPage } from './LandingPage'

describe('LandingPage', () => {
  it('renders the hero, journey strip and calls to action for guests', async () => {
    renderPage(<LandingPage />)
    expect(await screen.findByRole('heading', { level: 1, name: /Your curiosity has/ })).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: /Keşfetmeye Başla/ })[0]).toHaveAttribute('href', '/register')
    expect(screen.getByRole('list', { name: 'Bir önyargıdan insan davranışına' }).children).toHaveLength(5)
    for (const img of screen.getAllByRole('img')) expect(img).toHaveAccessibleName()
  })
})
