import { useEffect, useRef, useState } from 'react'
import { createRefractionMap } from '../refraction/refractionMap'

export interface Lens {
  width: number
  height: number
  /** PNG data URL of the displacement map */
  href: string
  scale: number
}

const cornerRadius = (element: HTMLElement) => {
  const value = getComputedStyle(element).borderTopLeftRadius
  const number = parseFloat(value) || 0
  return value.endsWith('%')
    ? (number / 100) * Math.min(element.offsetWidth, element.offsetHeight)
    : number
}

const buildLens = (element: HTMLElement, strength: number): Lens | null => {
  const width = element.offsetWidth
  const height = element.offsetHeight
  if (!width || !height) return null

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (!context) return null

  const map = createRefractionMap({
    width,
    height,
    radius: cornerRadius(element),
    strength,
  })
  const image = context.createImageData(width, height)
  image.data.set(map.pixels)
  context.putImageData(image, 0, 0)

  return { width, height, href: canvas.toDataURL(), scale: map.scale }
}

/**
 * Keeps a displacement map matching the size and corner radius of the element
 * the returned ref is attached to. `lens` is null until it can be built
 */
export const useRefraction = (strength: number, enabled: boolean) => {
  const ref = useRef<HTMLElement>(null)
  const [lens, setLens] = useState<Lens | null>(null)

  useEffect(() => {
    const element = ref.current
    if (!enabled || !element || typeof ResizeObserver === 'undefined') return

    // Fires once on observe, then on every size change
    const observer = new ResizeObserver(() =>
      setLens(buildLens(element, strength))
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [enabled, strength])

  return { ref, lens: enabled ? lens : null }
}
