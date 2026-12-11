import type { CSSProperties } from 'react'

// Inline styles beat classes, so a default has to step aside when `className`
// already sets that property. These match Tailwind utilities, variants included
const SET_BY_CLASS: Partial<Record<keyof CSSProperties, RegExp>> = {
  padding: /(^|\s|:)!?p[xytrblse]?-/,
  borderRadius: /(^|\s|:)!?rounded(-|\s|$)/,
  border: /(^|\s|:)!?border(-|\s|$)/,
  background: /(^|\s|:)!?bg-/,
  color: /(^|\s|:)!?text-/,
  fontSize: /(^|\s|:)!?text-(xs|sm|base|lg|\d?xl|\[)/,
  transition: /(^|\s|:)!?transition(-|\s|$)/,
}

/** Component defaults, minus what `className` sets, with `style` on top */
export const defaultStyle = (
  defaults: CSSProperties,
  className: string,
  style: CSSProperties | undefined
): CSSProperties => ({
  ...Object.fromEntries(
    Object.entries(defaults).filter(
      ([property]) =>
        !SET_BY_CLASS[property as keyof CSSProperties]?.test(className)
    )
  ),
  ...style,
})
