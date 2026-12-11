import type {
  ComponentPropsWithRef,
  CSSProperties,
  ElementType,
  HTMLAttributes,
  ReactElement,
  ReactNode,
} from 'react'

/** Props that belong to the glass itself, whatever element it renders as */
export interface LiquidGlassOwnProps {
  /** Content to display inside the glass container */
  children?: ReactNode

  /** Additional CSS classes for the root element */
  className?: string

  /**
   * Classes for the internal content wrapper that directly contains
   * `children`. Use it for layout (flex/grid) — layout classes on
   * `className` target the outer wrapper, not the content
   */
  contentClassName?: string

  /** Blur level for the backdrop filter (in px) */
  backdropBlur?: number

  /** Tint overlay color */
  tintColor?: string

  /** Displacement map scale (liquid effect intensity) */
  displacementScale?: number

  /** Turbulence base frequency (controls noise size) */
  turbulenceBaseFrequency?: string

  /** Turbulence seed (for different noise patterns) */
  turbulenceSeed?: number

  /**
   * Edge refraction strength, from 0 (off, the default) to 1: the rim of the
   * glass bends what is behind it, like a lens. It replaces the noise
   * distortion. Chromium only; other browsers keep the regular effect
   */
  refraction?: number

  /** Additional inline styles */
  style?: CSSProperties

  /** Disables the glass effect entirely, rendering plain children (useful for low-power devices or perf-sensitive lists) */
  disabled?: boolean
}

/** Element-agnostic props, handy for wrappers around the component */
export interface LiquidGlassProps
  extends
    Omit<HTMLAttributes<HTMLElement>, 'as' | keyof LiquidGlassOwnProps>,
    LiquidGlassOwnProps {
  /** HTML element or component to render (div, button, section, etc.) */
  as?: ElementType
}

/** Own props plus everything the element chosen with `as` accepts, `ref` included */
export type PolymorphicProps<T extends ElementType, Own> = Own & {
  /** HTML element or component to render (div, button, section, etc.) */
  as?: T
} & Omit<ComponentPropsWithRef<T>, keyof Own | 'as'>

export interface LiquidGlassComponent {
  <T extends ElementType = 'div'>(
    props: PolymorphicProps<T, LiquidGlassOwnProps>
  ): ReactElement | null
  displayName?: string
}
