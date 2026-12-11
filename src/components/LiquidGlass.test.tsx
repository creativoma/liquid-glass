import { fireEvent, render, screen } from '@testing-library/react'
import { createRef } from 'react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import LiquidGlass from './LiquidGlass'

// Mock browser detection to always return the full filter by default
vi.mock('../hooks/useBrowserDetection', () => ({
  useBrowserDetection: () => ({ useSimplifiedFilter: false }),
}))

/**
 * The component renders one root element containing, in order, the three glass
 * layers (backdrop, tint, content) plus the hidden SVG that defines the filter
 */
const getWrapper = (container: HTMLElement) =>
  container.firstElementChild as HTMLElement
const getLayers = (container: HTMLElement) => {
  const [backdrop, tint, content] = Array.from(
    getWrapper(container).children
  ).filter((el) => el.nodeName.toLowerCase() !== 'svg') as HTMLElement[]
  return { backdrop, tint, content }
}

describe('LiquidGlass', () => {
  describe('contentClassName', () => {
    it('applies contentClassName to the content layer', () => {
      const { container } = render(
        <LiquidGlass contentClassName="flex items-center">content</LiquidGlass>
      )
      const { content } = getLayers(container)
      expect(content).toHaveClass('flex', 'items-center')
    })

    it('keeps the content layer above the blur and tint layers', () => {
      const { container } = render(
        <LiquidGlass contentClassName="flex">content</LiquidGlass>
      )
      const { content } = getLayers(container)
      expect(content.style.zIndex).toBe('2')
    })

    it('wraps children with contentClassName when disabled', () => {
      const { container } = render(
        <LiquidGlass disabled contentClassName="flex gap-2">
          content
        </LiquidGlass>
      )
      const wrapper = container.children[0] as HTMLElement
      expect(wrapper.children[0]).toHaveClass('flex', 'gap-2')
    })
  })

  describe('rendering', () => {
    it('renders children', () => {
      render(<LiquidGlass>Hello world</LiquidGlass>)
      expect(screen.getByText('Hello world')).toBeInTheDocument()
    })

    it('renders as div by default', () => {
      const { container } = render(<LiquidGlass>content</LiquidGlass>)
      expect(getWrapper(container).nodeName).toBe('DIV')
    })

    it('renders as custom element with as prop', () => {
      const { container } = render(
        <LiquidGlass as="section">content</LiquidGlass>
      )
      expect(getWrapper(container).nodeName).toBe('SECTION')
    })

    it('renders as button', () => {
      const { container } = render(
        <LiquidGlass as="button">click me</LiquidGlass>
      )
      expect(getWrapper(container).nodeName).toBe('BUTTON')
    })

    it('adds nothing to its parent besides the element itself', () => {
      const { container } = render(
        <ul>
          <LiquidGlass as="li">item</LiquidGlass>
        </ul>
      )
      const list = container.querySelector('ul') as HTMLUListElement
      expect(Array.from(list.children).map((el) => el.nodeName)).toEqual(['LI'])
    })

    it('renders SVG filter element', () => {
      const { container } = render(<LiquidGlass>content</LiquidGlass>)
      expect(container.querySelector('svg')).toBeInTheDocument()
      expect(container.querySelector('filter')).toBeInTheDocument()
    })

    it('renders feTurbulence in filter', () => {
      const { container } = render(<LiquidGlass>content</LiquidGlass>)
      expect(container.querySelector('feTurbulence')).toBeInTheDocument()
    })

    it('SVG takes no space and is hidden from assistive technology', () => {
      const { container } = render(<LiquidGlass>content</LiquidGlass>)
      const svg = container.querySelector('svg') as SVGElement
      expect(svg).toHaveAttribute('aria-hidden', 'true')
      expect(svg.style.position).toBe('absolute')
      expect(svg.style.width).toBe('0px')
      expect(svg.style.height).toBe('0px')
    })
  })

  describe('wrapper styles', () => {
    it('applies position relative', () => {
      const { container } = render(<LiquidGlass>content</LiquidGlass>)
      expect(getWrapper(container).style.position).toBe('relative')
    })

    it('applies overflow hidden', () => {
      const { container } = render(<LiquidGlass>content</LiquidGlass>)
      expect(getWrapper(container).style.overflow).toBe('hidden')
    })

    it('applies box shadow by default', () => {
      const { container } = render(<LiquidGlass>content</LiquidGlass>)
      expect(getWrapper(container).style.boxShadow).toBeTruthy()
    })

    it('applies className to wrapper', () => {
      const { container } = render(
        <LiquidGlass className="custom-class rounded-2xl">content</LiquidGlass>
      )
      expect(getWrapper(container)).toHaveClass('rounded-2xl')
      expect(getWrapper(container)).toHaveClass('custom-class')
    })

    it('applies custom style prop merged with defaults', () => {
      const { container } = render(
        <LiquidGlass style={{ borderRadius: '16px' }}>content</LiquidGlass>
      )
      expect(getWrapper(container).style.borderRadius).toBe('16px')
      // Defaults still present
      expect(getWrapper(container).style.position).toBe('relative')
    })
  })

  describe('props', () => {
    it('passes through HTML attributes', () => {
      render(<LiquidGlass data-testid="glass-box">content</LiquidGlass>)
      expect(screen.getByTestId('glass-box')).toBeInTheDocument()
    })

    it('passes through aria attributes', () => {
      render(<LiquidGlass aria-label="glass container">content</LiquidGlass>)
      expect(
        screen.getByRole('generic', { name: 'glass container' })
      ).toBeInTheDocument()
    })

    it('applies tintColor to tint layer', () => {
      const { container } = render(
        <LiquidGlass tintColor="rgba(0, 0, 255, 0.5)">content</LiquidGlass>
      )
      const { tint } = getLayers(container)
      expect(tint.style.background).toBe('rgba(0, 0, 255, 0.5)')
    })

    it('applies backdropBlur in the inline style markup', () => {
      const { container } = render(
        <LiquidGlass backdropBlur={10}>content</LiquidGlass>
      )
      // jsdom may not parse backdrop-filter, so check the rendered HTML string
      expect(container.innerHTML).toContain('blur(10px)')
    })

    it('generates unique filter id per instance', () => {
      const { container: c1 } = render(<LiquidGlass>first</LiquidGlass>)
      const { container: c2 } = render(<LiquidGlass>second</LiquidGlass>)
      const filter1 = c1.querySelector('filter')?.id
      const filter2 = c2.querySelector('filter')?.id
      expect(filter1).not.toBe(filter2)
    })

    it('filter id contains "liquid-glass" prefix', () => {
      const { container } = render(<LiquidGlass>content</LiquidGlass>)
      expect(container.querySelector('filter')?.id).toMatch(/^liquid-glass-/)
    })

    it('sets displacementScale on feDisplacementMap', () => {
      const { container } = render(
        <LiquidGlass displacementScale={200}>content</LiquidGlass>
      )
      expect(
        container.querySelector('feDisplacementMap')?.getAttribute('scale')
      ).toBe('200')
    })

    it('sets turbulenceBaseFrequency on feTurbulence', () => {
      const { container } = render(
        <LiquidGlass turbulenceBaseFrequency="0.05 0.05">content</LiquidGlass>
      )
      expect(
        container.querySelector('feTurbulence')?.getAttribute('baseFrequency')
      ).toBe('0.05 0.05')
    })

    it('sets turbulenceSeed on feTurbulence', () => {
      const { container } = render(
        <LiquidGlass turbulenceSeed={7}>content</LiquidGlass>
      )
      expect(
        container.querySelector('feTurbulence')?.getAttribute('seed')
      ).toBe('7')
    })
  })

  describe('default prop values', () => {
    it('uses default backdropBlur of 2px', () => {
      const { container } = render(<LiquidGlass>content</LiquidGlass>)
      expect(container.innerHTML).toContain('blur(2px)')
    })

    it('uses default tintColor (semi-transparent white)', () => {
      const { container } = render(<LiquidGlass>content</LiquidGlass>)
      const { tint } = getLayers(container)
      expect(tint.style.background).toContain('rgba')
    })

    it('uses default displacementScale of 150', () => {
      const { container } = render(<LiquidGlass>content</LiquidGlass>)
      expect(
        container.querySelector('feDisplacementMap')?.getAttribute('scale')
      ).toBe('150')
    })
  })

  describe('simplified filter (Safari)', () => {
    beforeEach(() => {
      vi.resetModules()
    })

    it('renders feBlend instead of feDisplacementMap in simplified filter', async () => {
      vi.doMock('../hooks/useBrowserDetection', () => ({
        useBrowserDetection: () => ({ useSimplifiedFilter: true }),
      }))
      const { default: LiquidGlassSafari } = await import('./LiquidGlass')
      const { container } = render(
        <LiquidGlassSafari>content</LiquidGlassSafari>
      )
      expect(container.querySelector('feBlend')).toBeInTheDocument()
      expect(
        container.querySelector('feDisplacementMap')
      ).not.toBeInTheDocument()
    })

    it('simplified filter has extended bounds (x=-20%)', async () => {
      vi.doMock('../hooks/useBrowserDetection', () => ({
        useBrowserDetection: () => ({ useSimplifiedFilter: true }),
      }))
      const { default: LiquidGlassSafari } = await import('./LiquidGlass')
      const { container } = render(
        <LiquidGlassSafari>content</LiquidGlassSafari>
      )
      expect(container.querySelector('filter')?.getAttribute('x')).toBe('-20%')
    })

    it('applies translateZ(0) on backdrop in simplified mode', async () => {
      vi.doMock('../hooks/useBrowserDetection', () => ({
        useBrowserDetection: () => ({ useSimplifiedFilter: true }),
      }))
      const { default: LiquidGlassSafari } = await import('./LiquidGlass')
      const { container } = render(
        <LiquidGlassSafari>content</LiquidGlassSafari>
      )
      const { backdrop } = getLayers(container)
      expect(backdrop.style.transform).toBe('translateZ(0)')
    })
  })

  describe('disabled', () => {
    it('renders only children with no svg filter or glass layers', () => {
      const { container } = render(<LiquidGlass disabled>content</LiquidGlass>)
      expect(container.querySelector('svg')).not.toBeInTheDocument()
      expect(screen.getByText('content')).toBeInTheDocument()
    })

    it('renders as the wrapper element directly', () => {
      const { container } = render(
        <LiquidGlass disabled data-testid="glass-box">
          content
        </LiquidGlass>
      )
      expect(container.children).toHaveLength(1)
      expect(screen.getByTestId('glass-box')).toBeInTheDocument()
    })

    it('applies className and custom style when disabled', () => {
      const { container } = render(
        <LiquidGlass
          disabled
          className="custom-class"
          style={{ borderRadius: '16px' }}
        >
          content
        </LiquidGlass>
      )
      const wrapper = container.children[0] as HTMLElement
      expect(wrapper).toHaveClass('custom-class')
      expect(wrapper.style.borderRadius).toBe('16px')
      expect(wrapper.style.boxShadow).toBe('')
    })
  })

  describe('valid HTML inside phrasing-only elements', () => {
    it.each(['button', 'span', 'label'] as const)(
      'puts no div inside a %s',
      (tag) => {
        const { container } = render(<LiquidGlass as={tag}>text</LiquidGlass>)
        expect(getWrapper(container).querySelector('div')).toBeNull()
      }
    )

    it('keeps the content layer a block inside a button', () => {
      const { container } = render(<LiquidGlass as="button">text</LiquidGlass>)
      expect(getLayers(container).content.style.display).toBe('block')
    })

    it('lets contentClassName decide the display inside a button', () => {
      const { container } = render(
        <LiquidGlass as="button" contentClassName="flex">
          text
        </LiquidGlass>
      )
      expect(getLayers(container).content.style.display).toBe('')
    })
  })

  describe('ref', () => {
    it('points at the root element', () => {
      const ref = createRef<HTMLElement>()
      const { container } = render(
        <LiquidGlass as="section" ref={ref}>
          content
        </LiquidGlass>
      )
      expect(ref.current).toBe(getWrapper(container))
    })
  })

  describe('toggling disabled', () => {
    it('adds no layout box around children while disabled', () => {
      render(
        <LiquidGlass disabled>
          <p>text</p>
        </LiquidGlass>
      )
      expect(screen.getByText('text').parentElement?.style.display).toBe(
        'contents'
      )
    })

    it('keeps the state of its children', () => {
      const view = (disabled: boolean) => (
        <LiquidGlass disabled={disabled}>
          <input aria-label="name" defaultValue="" />
        </LiquidGlass>
      )
      const { rerender } = render(view(false))
      fireEvent.change(screen.getByLabelText('name'), {
        target: { value: 'typed' },
      })

      rerender(view(true))
      expect(screen.getByLabelText('name')).toHaveValue('typed')

      rerender(view(false))
      expect(screen.getByLabelText('name')).toHaveValue('typed')
    })
  })

  describe('layer structure', () => {
    it('backdrop layer has isolation isolate', () => {
      const { container } = render(<LiquidGlass>content</LiquidGlass>)
      const { backdrop } = getLayers(container)
      expect(backdrop.style.isolation).toBe('isolate')
    })

    it('backdrop layer has zIndex 0', () => {
      const { container } = render(<LiquidGlass>content</LiquidGlass>)
      const { backdrop } = getLayers(container)
      expect(backdrop.style.zIndex).toBe('0')
    })

    it('tint layer has zIndex 1', () => {
      const { container } = render(<LiquidGlass>content</LiquidGlass>)
      const { tint } = getLayers(container)
      expect(tint.style.zIndex).toBe('1')
    })

    it('content layer has zIndex 2', () => {
      const { container } = render(<LiquidGlass>content</LiquidGlass>)
      const { content } = getLayers(container)
      expect(content.style.zIndex).toBe('2')
    })

    it('backdrop layer inherits the border radius', () => {
      const { container } = render(<LiquidGlass>content</LiquidGlass>)
      const { backdrop } = getLayers(container)
      expect(backdrop.style.borderRadius).toBe('inherit')
    })

    it('tint layer inherits the border radius', () => {
      const { container } = render(<LiquidGlass>content</LiquidGlass>)
      const { tint } = getLayers(container)
      expect(tint.style.borderRadius).toBe('inherit')
    })

    it('all inner layers are positioned absolute except content', () => {
      const { container } = render(<LiquidGlass>content</LiquidGlass>)
      const { backdrop, tint, content } = getLayers(container)
      expect(backdrop.style.position).toBe('absolute')
      expect(tint.style.position).toBe('absolute')
      expect(content.style.position).toBe('relative')
    })
  })
})
