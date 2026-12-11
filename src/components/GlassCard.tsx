import { forwardRef } from 'react'
import type { ElementType, Ref } from 'react'
import LiquidGlass from './LiquidGlass'
import { defaultStyle } from './defaultStyle'
import type { GlassCardComponent, LiquidGlassProps } from './types'

function GlassCardRender(
  { className = '', style, backdropBlur = 4, ...rest }: LiquidGlassProps,
  ref: Ref<HTMLElement>
) {
  const Glass = LiquidGlass as ElementType

  return (
    <Glass
      {...rest}
      ref={ref}
      backdropBlur={backdropBlur}
      className={className}
      style={defaultStyle(
        { borderRadius: '24px', padding: '24px' },
        className,
        style
      )}
    />
  )
}

/** A rounded, padded sheet of liquid glass for a block of content */
const GlassCard = /* @__PURE__ */ forwardRef(
  GlassCardRender
) as unknown as GlassCardComponent

export default GlassCard
