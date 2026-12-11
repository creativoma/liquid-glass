import { forwardRef, useState } from 'react'
import type { ElementType, FocusEvent, PointerEvent, Ref } from 'react'
import LiquidGlass from './LiquidGlass'
import { defaultStyle } from './defaultStyle'
import { useBrowserDetection } from '../hooks/useBrowserDetection'
import type {
  GlassButtonComponent,
  GlassButtonProps,
  GlassButtonSize,
} from './types'

const SIZES: Record<GlassButtonSize, { padding: string; fontSize: string }> = {
  sm: { padding: '6px 14px', fontSize: '13px' },
  md: { padding: '10px 20px', fontSize: '15px' },
  lg: { padding: '14px 28px', fontSize: '17px' },
}

function GlassButtonRender(
  {
    as = 'button',
    size = 'md',
    effect = true,
    disabled = false,
    className = '',
    style,
    href,
    onClick,
    onPointerDown,
    onPointerUp,
    onPointerLeave,
    onPointerCancel,
    onFocus,
    onBlur,
    displacementScale,
    ...rest
  }: GlassButtonProps,
  ref: Ref<HTMLElement>
) {
  const [pressed, setPressed] = useState(false)
  const [keyboardFocus, setKeyboardFocus] = useState(false)
  const { prefersReducedMotion } = useBrowserDetection()
  const isButton = as === 'button'
  const moves = pressed && !disabled && !prefersReducedMotion

  // Only a real button has a native disabled state; anything else drops its
  // destination and handler and announces itself as disabled
  const elementProps = isButton
    ? { type: rest.type ?? 'button', nativeDisabled: disabled, onClick }
    : {
        href: disabled ? undefined : href,
        onClick: disabled ? undefined : onClick,
        'aria-disabled': disabled || undefined,
      }

  const press =
    (next: boolean, handler?: (event: PointerEvent<HTMLElement>) => void) =>
    (event: PointerEvent<HTMLElement>) => {
      setPressed(next)
      handler?.(event)
    }

  const buttonStyle = defaultStyle(
    {
      // The browser's own button look would sit behind the glass
      background: 'transparent',
      border: 'none',
      color: 'inherit',
      fontFamily: 'inherit',
      textDecoration: 'none',
      outlineOffset: '2px',
      display: 'inline-block',
      borderRadius: '9999px',
      ...SIZES[size],
      cursor: disabled ? 'not-allowed' : 'pointer',
      opacity: disabled ? 0.5 : undefined,
      transition: prefersReducedMotion ? undefined : 'transform 150ms ease',
    },
    className,
    style
  )

  // The public types of LiquidGlass don't know about `nativeDisabled`
  const Glass = LiquidGlass as ElementType

  return (
    <Glass
      {...rest}
      {...elementProps}
      ref={ref}
      as={as}
      disabled={!effect}
      className={className}
      // The displacement filter samples the focus ring and smears it across
      // the glass, so it rests while the ring is showing
      displacementScale={keyboardFocus ? 0 : displacementScale}
      onFocus={(event: FocusEvent<HTMLElement>) => {
        setKeyboardFocus(event.currentTarget.matches(':focus-visible'))
        onFocus?.(event)
      }}
      onBlur={(event: FocusEvent<HTMLElement>) => {
        setKeyboardFocus(false)
        onBlur?.(event)
      }}
      style={{ ...buttonStyle, ...(moves && { transform: 'scale(0.96)' }) }}
      onPointerDown={press(true, onPointerDown)}
      onPointerUp={press(false, onPointerUp)}
      onPointerLeave={press(false, onPointerLeave)}
      onPointerCancel={press(false, onPointerCancel)}
    />
  )
}

/** A button made of liquid glass. Renders a link with `as="a"` */
const GlassButton = /* @__PURE__ */ forwardRef(
  GlassButtonRender
) as unknown as GlassButtonComponent

export default GlassButton
