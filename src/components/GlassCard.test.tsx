import { render, screen } from '@testing-library/react'
import { createRef } from 'react'
import { describe, it, expect } from 'vitest'
import GlassCard from './GlassCard'

const card = () => screen.getByTestId('card')

describe('GlassCard', () => {
  it('renders its content with rounded corners and padding', () => {
    render(<GlassCard data-testid="card">content</GlassCard>)
    expect(card()).toHaveTextContent('content')
    expect(card().style.borderRadius).toBe('24px')
    expect(card().style.padding).toBe('24px')
  })

  it('frosts more than the bare glass, for readable text', () => {
    render(<GlassCard data-testid="card">content</GlassCard>)
    expect(card().innerHTML).toContain('blur(4px)')
  })

  it('takes any glass prop', () => {
    render(
      <GlassCard data-testid="card" backdropBlur={12} tintColor="red">
        content
      </GlassCard>
    )
    expect(card().innerHTML).toContain('blur(12px)')
    expect(card().innerHTML).toContain('background: red')
  })

  it('lets className and style override its defaults', () => {
    render(
      <GlassCard
        data-testid="card"
        className="rounded-none"
        style={{ padding: '2px' }}
      >
        content
      </GlassCard>
    )
    expect(card().style.borderRadius).toBe('')
    expect(card().style.padding).toBe('2px')
  })

  it('renders as another element and forwards its ref', () => {
    const ref = createRef<HTMLElement>()
    render(
      <GlassCard as="article" ref={ref} data-testid="card">
        content
      </GlassCard>
    )
    expect(card().nodeName).toBe('ARTICLE')
    expect(ref.current).toBe(card())
  })
})
