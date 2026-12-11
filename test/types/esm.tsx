// Type-level tests for the published package, resolved exactly like an ESM
// consumer on `moduleResolution: nodenext`. Every @ts-expect-error doubles as
// a guard: if the types silently degrade to `any`, it becomes unused and fails
import { createRef } from 'react'
import {
  GlassButton,
  GlassCard,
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

// --- Polymorphism: the accepted props follow `as` ---

export const link = (
  <LiquidGlass as="a" href="/docs" target="_blank">
    docs
  </LiquidGlass>
)

export const submit = (
  <LiquidGlass as="button" type="submit" onClick={(e) => e.currentTarget.form}>
    send
  </LiquidGlass>
)

// @ts-expect-error a div (the default) has no href
export const divWithHref = <LiquidGlass href="/docs">docs</LiquidGlass>

const RouterLink = (props: { to: string; className?: string }) => (
  <a href={props.to} className={props.className} />
)
export const routed = <LiquidGlass as={RouterLink} to="/docs" />

// @ts-expect-error `to` must be a string
export const badRoute = <LiquidGlass as={RouterLink} to={1} />

// --- Refs ---

const divRef = createRef<HTMLDivElement>()
export const withRef = <LiquidGlass ref={divRef}>content</LiquidGlass>

const anchorRef = createRef<HTMLAnchorElement>()
export const linkWithRef = (
  <LiquidGlass as="a" ref={anchorRef}>
    docs
  </LiquidGlass>
)

// --- Backwards compatibility with 1.5 ---

const stored: LiquidGlassProps = { as: 'section', backdropBlur: 3, id: 'x' }
export const spread = <LiquidGlass {...stored} />

export const Wrapper = (props: LiquidGlassProps) => <LiquidGlass {...props} />

// --- GlassButton and GlassCard ---

export const button = (
  <GlassButton size="lg" type="submit" disabled refraction={0.5}>
    send
  </GlassButton>
)

export const linkButton = (
  <GlassButton as="a" href="/docs">
    docs
  </GlassButton>
)

// @ts-expect-error there is no xl size
export const badSize = <GlassButton size="xl">send</GlassButton>

// @ts-expect-error a button has no href
export const buttonWithHref = <GlassButton href="/docs">docs</GlassButton>

export const cardElement = (
  <GlassCard as="article" aria-label="card" backdropBlur={8}>
    content
  </GlassCard>
)

// @ts-expect-error refraction is a number
export const badRefraction = <GlassCard refraction="high">content</GlassCard>
