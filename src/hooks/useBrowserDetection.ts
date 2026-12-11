import { useSyncExternalStore } from 'react'

// RegExp patterns hoisted to module level for performance
const IOS_REGEX = /iPad|iPhone|iPod/
const SAFARI_REGEX = /^((?!chrome|android).)*safari/i
// Not matched by Chrome on iOS ("CriOS"), which runs on WebKit
const CHROMIUM_REGEX = /Chrom(e|ium)\//

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'
const REDUCED_TRANSPARENCY_QUERY = '(prefers-reduced-transparency: reduce)'

/**
 * Detects if the browser has limited SVG filter support (Safari/iOS)
 * Uses feature detection combined with user agent as fallback
 */
const hasLimitedFilterSupport = (): boolean => {
  if (typeof window === 'undefined') return false

  // Check for Safari/iOS using user agent as a practical approach
  // since feDisplacementMap support detection is complex and unreliable
  const ua = window.navigator.userAgent
  const isIOS = IOS_REGEX.test(ua)
  const isSafari = SAFARI_REGEX.test(ua)

  return isIOS || isSafari
}

// Only Chromium applies SVG filters through backdrop-filter. CSS.supports()
// can't tell: other engines accept the syntax and then render nothing
const isChromium = (): boolean => {
  if (typeof window === 'undefined') return false
  return CHROMIUM_REGEX.test(window.navigator.userAgent)
}

const matches = (query: string): boolean => {
  if (typeof window === 'undefined' || !window.matchMedia) return false
  return window.matchMedia(query).matches
}

const subscribeTo = (query: string) => (onChange: () => void) => {
  if (typeof window === 'undefined' || !window.matchMedia) return () => {}
  const mediaQuery = window.matchMedia(query)
  mediaQuery.addEventListener('change', onChange)
  return () => mediaQuery.removeEventListener('change', onChange)
}

// The full filter (turbulence + displacement) is the most GPU-intensive path,
// so reduced-motion users get the cheaper filter too
const prefersReducedMotion = () => matches(REDUCED_MOTION_QUERY)
const subscribeToReducedMotion = subscribeTo(REDUCED_MOTION_QUERY)

const prefersReducedTransparency = () => matches(REDUCED_TRANSPARENCY_QUERY)
const subscribeToReducedTransparency = subscribeTo(REDUCED_TRANSPARENCY_QUERY)

// The user agent never changes during a session — nothing to subscribe to
const subscribeToNothing = () => () => {}

// Server snapshots are false so SSR and hydration always render the full
// filter markup; the client value takes over right after hydration
const serverSnapshot = () => false

/**
 * Custom hook for detecting browser capabilities
 * Returns whether a simplified filter should be used for Safari/iOS
 * or when the user has requested reduced motion
 */
export const useBrowserDetection = () => {
  const isReducedMotion = useSyncExternalStore(
    subscribeToReducedMotion,
    prefersReducedMotion,
    serverSnapshot
  )
  const isReducedTransparency = useSyncExternalStore(
    subscribeToReducedTransparency,
    prefersReducedTransparency,
    serverSnapshot
  )
  const limitedFilterSupport = useSyncExternalStore(
    subscribeToNothing,
    hasLimitedFilterSupport,
    serverSnapshot
  )

  const chromium = useSyncExternalStore(
    subscribeToNothing,
    isChromium,
    serverSnapshot
  )

  return {
    supportsRefraction: chromium && !limitedFilterSupport && !isReducedMotion,
    useSimplifiedFilter: limitedFilterSupport || isReducedMotion,
    prefersReducedMotion: isReducedMotion,
    prefersReducedTransparency: isReducedTransparency,
  }
}
