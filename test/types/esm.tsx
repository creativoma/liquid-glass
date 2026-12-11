// Type-level tests for the published package, resolved exactly like an ESM
// consumer on `moduleResolution: nodenext`. Every @ts-expect-error doubles as
// a guard: if the types silently degrade to `any`, it becomes unused and fails
import {
  LiquidGlass,
  useBrowserDetection,
  type LiquidGlassProps,
} from '@creativoma/liquid-glass'

export const valid = <LiquidGlass backdropBlur={4}>content</LiquidGlass>

// @ts-expect-error the hook is a function, not a symbol
export const badHook: symbol = useBrowserDetection

// @ts-expect-error props are an object type
export const badProps: LiquidGlassProps = 123

// @ts-expect-error backdropBlur is a number
export const badElement = <LiquidGlass backdropBlur="4">content</LiquidGlass>
