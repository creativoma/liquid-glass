import { act, render } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import LiquidGlass from './LiquidGlass'

const CHROME =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36'

// jsdom has no layout, canvas or ResizeObserver: stand-ins for those browser APIs
let size = { width: 200, height: 120 }
let resizeCallbacks: (() => void)[] = []

class FakeResizeObserver {
  private callback: () => void
  constructor(callback: () => void) {
    this.callback = callback
  }
  observe() {
    resizeCallbacks.push(this.callback)
    this.callback()
  }
  disconnect() {
    resizeCallbacks = resizeCallbacks.filter((cb) => cb !== this.callback)
  }
}

const resizeTo = (width: number, height: number) => {
  size = { width, height }
  act(() => resizeCallbacks.forEach((cb) => cb()))
}

const backdropFilterOf = (container: HTMLElement) =>
  container.innerHTML.match(/backdrop-filter: ([^;"]+)/)?.[1]

beforeEach(() => {
  size = { width: 200, height: 120 }
  resizeCallbacks = []
  vi.stubGlobal('ResizeObserver', FakeResizeObserver)
  vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(CHROME)
  vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(
    () => size.width
  )
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(
    () => size.height
  )
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
    createImageData: (width: number, height: number) => ({
      data: new Uint8ClampedArray(width * height * 4),
    }),
    putImageData: () => {},
  } as unknown as ReturnType<HTMLCanvasElement['getContext']>)
  vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue(
    'data:image/png;base64,map'
  )
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('refraction', () => {
  it('bends the backdrop through a lens the size of the glass', () => {
    const { container } = render(
      <LiquidGlass refraction={0.8}>content</LiquidGlass>
    )
    const image = container.querySelector('feImage')
    expect(image).toHaveAttribute('href', 'data:image/png;base64,map')
    expect(image).toHaveAttribute('width', '200')
    expect(image).toHaveAttribute('height', '120')
    const id = container.querySelector('filter')?.id
    expect(backdropFilterOf(container)).toMatch(
      new RegExp(`^url\\(.*#${id}.*\\) blur\\(2px\\)$`)
    )
  })

  it('keeps the lens in step with the size of the glass', () => {
    const { container } = render(
      <LiquidGlass refraction={0.8}>content</LiquidGlass>
    )
    resizeTo(320, 90)
    const image = container.querySelector('feImage')
    expect(image).toHaveAttribute('width', '320')
    expect(image).toHaveAttribute('height', '90')
  })

  it('stops observing when unmounted', () => {
    const { unmount } = render(
      <LiquidGlass refraction={0.8}>content</LiquidGlass>
    )
    unmount()
    expect(resizeCallbacks).toHaveLength(0)
  })

  describe('keeps the regular effect', () => {
    const expectRegularEffect = (container: HTMLElement) => {
      expect(container.querySelector('feImage')).toBeNull()
      expect(container.querySelector('feTurbulence')).not.toBeNull()
      expect(backdropFilterOf(container)).toBe('blur(2px)')
    }

    it('by default', () => {
      const { container } = render(<LiquidGlass>content</LiquidGlass>)
      expectRegularEffect(container)
    })

    it.each([
      [
        'Safari',
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15',
      ],
      [
        'Chrome on iOS (WebKit underneath)',
        'Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/140.0.0.0 Mobile/15E148 Safari/604.1',
      ],
      [
        'Firefox',
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:143.0) Gecko/20100101 Firefox/143.0',
      ],
    ])('on %s', (_name, userAgent) => {
      vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(userAgent)
      const { container } = render(
        <LiquidGlass refraction={0.8}>content</LiquidGlass>
      )
      expect(container.querySelector('feImage')).toBeNull()
      expect(backdropFilterOf(container)).toBe('blur(2px)')
    })

    it('for users who prefer reduced motion', () => {
      vi.stubGlobal('matchMedia', (query: string) => ({
        matches: query === '(prefers-reduced-motion: reduce)',
        addEventListener: () => {},
        removeEventListener: () => {},
      }))
      const { container } = render(
        <LiquidGlass refraction={0.8}>content</LiquidGlass>
      )
      expect(container.querySelector('feImage')).toBeNull()
    })

    it('without canvas support', () => {
      vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
      const { container } = render(
        <LiquidGlass refraction={0.8}>content</LiquidGlass>
      )
      expectRegularEffect(container)
    })

    it('without ResizeObserver', () => {
      vi.stubGlobal('ResizeObserver', undefined)
      const { container } = render(
        <LiquidGlass refraction={0.8}>content</LiquidGlass>
      )
      expectRegularEffect(container)
    })

    it('while the glass has no size', () => {
      size = { width: 0, height: 0 }
      const { container } = render(
        <LiquidGlass refraction={0.8}>content</LiquidGlass>
      )
      expectRegularEffect(container)
    })
  })

  it('goes away when disabled and comes back when re-enabled', () => {
    const view = (disabled: boolean) => (
      <LiquidGlass refraction={0.8} disabled={disabled}>
        content
      </LiquidGlass>
    )
    const { container, rerender } = render(view(false))
    rerender(view(true))
    expect(container.querySelector('feImage')).toBeNull()
    rerender(view(false))
    expect(container.querySelector('feImage')).not.toBeNull()
  })
})
