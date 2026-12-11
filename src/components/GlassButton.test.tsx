import { fireEvent, render, screen } from '@testing-library/react'
import { createRef } from 'react'
import { describe, it, expect, vi } from 'vitest'
import GlassButton from './GlassButton'

const button = () => screen.getByRole('button', { name: 'Save' })

describe('GlassButton', () => {
  it('is a button that does not submit forms by accident', () => {
    render(<GlassButton>Save</GlassButton>)
    expect(button()).toHaveAttribute('type', 'button')
  })

  it('can submit a form when asked to', () => {
    render(<GlassButton type="submit">Save</GlassButton>)
    expect(button()).toHaveAttribute('type', 'submit')
  })

  it('responds to clicks', () => {
    const onClick = vi.fn()
    render(<GlassButton onClick={onClick}>Save</GlassButton>)
    fireEvent.click(button())
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('is really disabled when disabled', () => {
    const onClick = vi.fn()
    render(
      <GlassButton disabled onClick={onClick}>
        Save
      </GlassButton>
    )
    expect(button()).toBeDisabled()
    fireEvent.click(button())
    expect(onClick).not.toHaveBeenCalled()
  })

  it('can drop the glass effect and stay usable', () => {
    const { container } = render(<GlassButton effect={false}>Save</GlassButton>)
    expect(container.querySelector('filter')).toBeNull()
    expect(button()).toBeEnabled()
  })

  it('forwards its ref', () => {
    const ref = createRef<HTMLButtonElement>()
    render(<GlassButton ref={ref}>Save</GlassButton>)
    expect(ref.current).toBe(button())
  })

  describe('as a link', () => {
    it('renders an anchor without button attributes', () => {
      render(
        <GlassButton as="a" href="/docs">
          Docs
        </GlassButton>
      )
      const link = screen.getByRole('link', { name: 'Docs' })
      expect(link).toHaveAttribute('href', '/docs')
      expect(link).not.toHaveAttribute('type')
    })

    it('cannot be followed or clicked when disabled', () => {
      const onClick = vi.fn()
      render(
        <GlassButton as="a" href="/docs" disabled onClick={onClick}>
          Docs
        </GlassButton>
      )
      const link = screen.getByText('Docs').closest('a') as HTMLAnchorElement
      expect(link).not.toHaveAttribute('href')
      expect(link).toHaveAttribute('aria-disabled', 'true')
      fireEvent.click(link)
      expect(onClick).not.toHaveBeenCalled()
    })
  })

  describe('appearance', () => {
    it('drops the native button chrome that would hide the glass', () => {
      render(<GlassButton>Save</GlassButton>)
      expect(button().style.background).toBe('transparent')
      expect(button().style.borderStyle).toBe('none')
    })

    it('keeps the focus outline', () => {
      render(<GlassButton>Save</GlassButton>)
      expect(button().style.outline).toBe('')
    })

    it('grows with its size, md being the default', () => {
      const paddingOf = (size?: 'sm' | 'md' | 'lg') => {
        const { unmount } = render(<GlassButton size={size}>Save</GlassButton>)
        const horizontal = parseFloat(button().style.padding.split(' ')[1])
        unmount()
        return horizontal
      }
      expect(paddingOf('sm')).toBeLessThan(paddingOf('md'))
      expect(paddingOf('lg')).toBeGreaterThan(paddingOf('md'))
      expect(paddingOf()).toBe(paddingOf('md'))
    })

    it('lets style override its defaults', () => {
      render(
        <GlassButton style={{ padding: '3px', borderRadius: '4px' }}>
          Save
        </GlassButton>
      )
      expect(button().style.padding).toBe('3px')
      expect(button().style.borderRadius).toBe('4px')
    })

    it.each(['p-8', 'px-2', 'sm:py-4', '!p-0'])(
      'steps aside for the padding utility %s',
      (utility) => {
        render(<GlassButton className={utility}>Save</GlassButton>)
        expect(button().style.padding).toBe('')
        expect(button().style.borderRadius).not.toBe('')
      }
    )

    it('steps aside for radius, border and background utilities', () => {
      render(
        <GlassButton className="rounded-md border border-white bg-sky-500">
          Save
        </GlassButton>
      )
      expect(button().style.borderRadius).toBe('')
      expect(button().style.borderStyle).toBe('')
      expect(button().style.background).toBe('')
    })

    it('is not confused by classes that merely contain those letters', () => {
      render(<GlassButton className="gap-2 shadow-lg">Save</GlassButton>)
      expect(button().style.padding).not.toBe('')
    })

    it('looks disabled when disabled', () => {
      render(<GlassButton disabled>Save</GlassButton>)
      expect(button().style.cursor).toBe('not-allowed')
      expect(Number(button().style.opacity)).toBeLessThan(1)
    })
  })

  // The displacement filter samples the focus ring and smears it over the glass
  describe('keyboard focus', () => {
    const distortion = (container: HTMLElement) =>
      container.querySelector('feDisplacementMap')?.getAttribute('scale')

    const focusAs = (visible: boolean) => {
      const matches = Element.prototype.matches
      vi.spyOn(Element.prototype, 'matches').mockImplementation(function (
        this: Element,
        selector: string
      ) {
        return selector === ':focus-visible'
          ? visible
          : matches.call(this, selector)
      })
      fireEvent.focus(button())
      vi.restoreAllMocks()
    }

    it('calms the distortion while the ring shows, then restores it', () => {
      const { container } = render(
        <GlassButton displacementScale={90}>Save</GlassButton>
      )
      focusAs(true)
      expect(distortion(container)).toBe('0')
      fireEvent.blur(button())
      expect(distortion(container)).toBe('90')
    })

    it('leaves the glass alone when focused by a pointer', () => {
      const { container } = render(<GlassButton>Save</GlassButton>)
      focusAs(false)
      expect(distortion(container)).toBe('150')
    })

    it('still calls your own focus handlers', () => {
      const onFocus = vi.fn()
      const onBlur = vi.fn()
      render(
        <GlassButton onFocus={onFocus} onBlur={onBlur}>
          Save
        </GlassButton>
      )
      fireEvent.focus(button())
      fireEvent.blur(button())
      expect(onFocus).toHaveBeenCalledOnce()
      expect(onBlur).toHaveBeenCalledOnce()
    })
  })

  describe('press feedback', () => {
    it('shrinks while pressed and springs back', () => {
      render(<GlassButton>Save</GlassButton>)
      fireEvent.pointerDown(button())
      expect(button().style.transform).toBe('scale(0.96)')
      fireEvent.pointerUp(button())
      expect(button().style.transform).toBe('')
    })

    it('springs back when the pointer leaves', () => {
      render(<GlassButton>Save</GlassButton>)
      fireEvent.pointerDown(button())
      fireEvent.pointerLeave(button())
      expect(button().style.transform).toBe('')
    })

    it('does not move when disabled', () => {
      render(<GlassButton disabled>Save</GlassButton>)
      fireEvent.pointerDown(button())
      expect(button().style.transform).toBe('')
    })

    it('does not move for users who prefer reduced motion', () => {
      vi.stubGlobal('matchMedia', (query: string) => ({
        matches: query === '(prefers-reduced-motion: reduce)',
        addEventListener: () => {},
        removeEventListener: () => {},
      }))
      render(<GlassButton>Save</GlassButton>)
      fireEvent.pointerDown(button())
      expect(button().style.transform).toBe('')
      vi.unstubAllGlobals()
    })

    it('still calls your own pointer handlers', () => {
      const onPointerDown = vi.fn()
      render(<GlassButton onPointerDown={onPointerDown}>Save</GlassButton>)
      fireEvent.pointerDown(button())
      expect(onPointerDown).toHaveBeenCalledOnce()
    })
  })
})
