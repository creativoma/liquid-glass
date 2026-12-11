import { forwardRef, useId, useMemo } from 'react'
import type { Ref } from 'react'
import type { LiquidGlassComponent, LiquidGlassProps } from './types'
import { useBrowserDetection } from '../hooks/useBrowserDetection'
import { useRefraction } from '../hooks/useRefraction'

// These elements only allow phrasing content, so the layers must be spans
const PHRASING_ONLY = new Set<unknown>(['button', 'span', 'label'])

// Minimum frost, in px, for users who asked for less transparency
const REDUCED_TRANSPARENCY_BLUR = 24

function LiquidGlassRender(
  {
    children,
    className = '',
    contentClassName,
    backdropBlur = 2,
    tintColor = 'rgba(255, 255, 255, .2)',
    displacementScale = 150,
    turbulenceBaseFrequency = '0.008 0.008',
    turbulenceSeed = 1.5,
    refraction = 0,
    as: Component = 'div',
    style,
    disabled = false,
    nativeDisabled,
    ...rest
  }: LiquidGlassProps & {
    // Internal, used by GlassButton: `disabled` above means "no effect", so the
    // element's own disabled attribute needs another way in
    nativeDisabled?: boolean
  },
  ref: Ref<HTMLElement>
) {
  const filterId = useId()
  const cleanFilterId = `liquid-glass-${filterId.replace(/:/g, '-')}`
  const {
    useSimplifiedFilter,
    prefersReducedTransparency,
    supportsRefraction,
  } = useBrowserDetection()
  const distort = !disabled && !prefersReducedTransparency
  const blur = prefersReducedTransparency
    ? Math.max(backdropBlur, REDUCED_TRANSPARENCY_BLUR)
    : backdropBlur
  const { ref: backdropRef, lens } = useRefraction(
    refraction,
    distort && supportsRefraction && refraction > 0
  )
  const frost = lens
    ? `url(#${cleanFilterId}) blur(${blur}px)`
    : `blur(${blur}px)`

  const wrapperStyle = useMemo(
    () => ({
      position: 'relative' as const,
      overflow: 'hidden' as const,
      boxShadow: disabled
        ? undefined
        : '0 6px 6px rgba(0, 0, 0, 0.2), 0 0 20px rgba(0, 0, 0, 0.1)',
      ...style,
    }),
    [disabled, style]
  )

  const isPhrasingOnly = PHRASING_ONLY.has(Component)
  const Layer = isPhrasingOnly ? 'span' : 'div'

  // `disabled` only hides the effect: every node keeps its position in the
  // tree, so toggling it never remounts (and resets) the children
  const contentStyle = disabled
    ? contentClassName
      ? undefined
      : { display: 'contents' }
    : {
        position: 'relative' as const,
        zIndex: 2,
        // A span is inline by default; an inline `display` would beat the
        // layout classes in contentClassName, so only set it without them
        ...(isPhrasingOnly && !contentClassName && { display: 'block' }),
      }

  return (
    <Component
      ref={ref}
      className={className}
      style={wrapperStyle}
      {...rest}
      {...(nativeDisabled && { disabled: true })}
    >
      {distort && (
        <svg
          aria-hidden="true"
          focusable="false"
          style={{ position: 'absolute', width: 0, height: 0 }}
          suppressHydrationWarning
        >
          {lens ? (
            // Edge refraction, applied to the backdrop itself. The map is in
            // sRGB: linearRGB would shift its neutral value and skew the glass
            <filter
              id={cleanFilterId}
              x={0}
              y={0}
              width={lens.width}
              height={lens.height}
              filterUnits="userSpaceOnUse"
              colorInterpolationFilters="sRGB"
            >
              <feImage
                href={lens.href}
                x={0}
                y={0}
                width={lens.width}
                height={lens.height}
                preserveAspectRatio="none"
                result="lens"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="lens"
                scale={lens.scale}
                xChannelSelector="R"
                yChannelSelector="G"
              />
            </filter>
          ) : useSimplifiedFilter ? (
            // Simplified filter for Safari/iOS - uses only well-supported primitives
            // Note: displacementScale has no effect in this filter path
            <filter
              id={cleanFilterId}
              x="-20%"
              y="-20%"
              width="140%"
              height="140%"
              filterUnits="objectBoundingBox"
            >
              <feTurbulence
                type="fractalNoise"
                baseFrequency={turbulenceBaseFrequency}
                numOctaves={2}
                seed={turbulenceSeed}
                result="turbulence"
              />
              <feGaussianBlur in="turbulence" stdDeviation="2" result="blur" />
              <feColorMatrix
                in="blur"
                type="matrix"
                values="1 0 0 0 0
                      0 1 0 0 0
                      0 0 1 0 0
                      0 0 0 0.15 0"
                result="transparency"
              />
              <feBlend in="SourceGraphic" in2="transparency" mode="normal" />
            </filter>
          ) : (
            // Full-featured filter for non-Safari browsers
            <filter
              id={cleanFilterId}
              x="0%"
              y="0%"
              width="100%"
              height="100%"
              filterUnits="objectBoundingBox"
            >
              <feTurbulence
                type="fractalNoise"
                baseFrequency={turbulenceBaseFrequency}
                numOctaves={1}
                seed={turbulenceSeed}
                result="turbulence"
              />

              <feGaussianBlur
                in="turbulence"
                stdDeviation={3}
                result="softMap"
              />

              <feDisplacementMap
                in="SourceGraphic"
                in2="softMap"
                scale={displacementScale}
                xChannelSelector="R"
                yChannelSelector="G"
              />
            </filter>
          )}
        </svg>
      )}

      {!disabled && (
        <Layer
          ref={backdropRef as Ref<never>}
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 0,
            overflow: 'hidden',
            borderRadius: 'inherit',
            backdropFilter: frost,
            WebkitBackdropFilter: frost,
            filter: distort && !lens ? `url(#${cleanFilterId})` : undefined,
            isolation: 'isolate',
            ...(useSimplifiedFilter && {
              transform: 'translateZ(0)',
              willChange: 'transform',
            }),
          }}
        />
      )}

      {!disabled && (
        <Layer
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 1,
            borderRadius: 'inherit',
            background: tintColor,
          }}
        />
      )}

      <Layer className={contentClassName} style={contentStyle}>
        {children}
      </Layer>
    </Component>
  )
}

// forwardRef keeps `ref` working on React 18
const LiquidGlass = /* @__PURE__ */ forwardRef(
  LiquidGlassRender
) as unknown as LiquidGlassComponent

export default LiquidGlass
