// Same guard for `require` consumers, which resolve to index.d.cts
import liquidGlass = require('@creativoma/liquid-glass')

export const props: liquidGlass.LiquidGlassProps = { backdropBlur: 4 }

// @ts-expect-error the hook is a function, not a symbol
export const badHook: symbol = liquidGlass.useBrowserDetection

// @ts-expect-error backdropBlur is a number
export const badProps: liquidGlass.LiquidGlassProps = { backdropBlur: '4' }
