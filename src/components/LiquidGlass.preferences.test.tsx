import { render } from '@testing-library/react'
import { describe, it, expect, afterEach } from 'vitest'
import LiquidGlass from './LiquidGlass'

const originalMatchMedia = window.matchMedia

const prefer = (activeQuery: string) => {
  window.matchMedia = ((query: string) => ({
    matches: query === activeQuery,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  })) as unknown as typeof window.matchMedia
}

describe('prefers-reduced-transparency', () => {
  afterEach(() => {
    window.matchMedia = originalMatchMedia
  })

  it('does not distort the backdrop', () => {
    prefer('(prefers-reduced-transparency: reduce)')
    const { container } = render(<LiquidGlass>content</LiquidGlass>)
    expect(container.querySelector('filter')).toBeNull()
    expect(container.innerHTML).not.toContain('url(#')
  })

  it('frosts the backdrop heavily so content stays readable', () => {
    prefer('(prefers-reduced-transparency: reduce)')
    const { container } = render(<LiquidGlass>content</LiquidGlass>)
    expect(container.innerHTML).toContain('blur(24px)')
  })

  it('keeps a blur stronger than that if one was asked for', () => {
    prefer('(prefers-reduced-transparency: reduce)')
    const { container } = render(
      <LiquidGlass backdropBlur={40}>content</LiquidGlass>
    )
    expect(container.innerHTML).toContain('blur(40px)')
  })

  it('leaves the effect alone without the preference', () => {
    prefer('(none)')
    const { container } = render(<LiquidGlass>content</LiquidGlass>)
    expect(container.querySelector('filter')).not.toBeNull()
    expect(container.innerHTML).toContain('blur(2px)')
  })
})
