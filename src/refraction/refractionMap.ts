export interface RefractionMapOptions {
  width: number
  height: number
  /** Corner radius of the glass, in px */
  radius: number
  /** 0 (flat glass) to 1 (strongest bend) */
  strength: number
}

export interface RefractionMap {
  width: number
  height: number
  /** RGBA pixels: R and G encode the x and y offset around the mid value */
  pixels: Uint8ClampedArray<ArrayBuffer>
  /** `scale` for the feDisplacementMap that decodes the offsets back to px */
  scale: number
}

// Width of the curved rim, and so also the largest offset, in px
const BEZEL = 24
const NEUTRAL = 127.5

/**
 * Builds the displacement map of a rounded-rectangle lens: flat in the middle,
 * with a rim that samples the backdrop from further inside the glass
 */
export const createRefractionMap = ({
  width,
  height,
  radius,
  strength,
}: RefractionMapOptions): RefractionMap => {
  const halfWidth = width / 2
  const halfHeight = height / 2
  const bezel = Math.min(BEZEL, halfWidth, halfHeight)
  const corner = Math.min(radius, halfWidth, halfHeight)
  const intensity = Math.min(Math.max(strength, 0), 1)
  const scale = bezel * 2
  const pixels = new Uint8ClampedArray(width * height * 4)

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      // Position of the pixel centre relative to the centre of the glass
      const px = x + 0.5 - halfWidth
      const py = y + 0.5 - halfHeight
      // Signed distance to the rounded rectangle (negative inside)
      const qx = Math.abs(px) - (halfWidth - corner)
      const qy = Math.abs(py) - (halfHeight - corner)
      const outsideX = Math.max(qx, 0)
      const outsideY = Math.max(qy, 0)
      const distance =
        Math.hypot(outsideX, outsideY) + Math.min(Math.max(qx, qy), 0) - corner

      // 0 where the glass is flat, 1 at the very edge
      const rim = distance > 0 ? 0 : Math.max(0, 1 + distance / bezel)
      const amount = rim * rim * bezel * intensity

      // Outward normal of the edge nearest to this pixel
      const inCorner = qx > 0 && qy > 0
      const length = inCorner ? Math.hypot(qx, qy) : 1
      const nx = Math.sign(px) * (inCorner ? qx / length : qx > qy ? 1 : 0)
      const ny = Math.sign(py) * (inCorner ? qy / length : qx > qy ? 0 : 1)

      const i = (y * width + x) * 4
      pixels[i] = NEUTRAL - ((nx * amount) / scale) * 255
      pixels[i + 1] = NEUTRAL - ((ny * amount) / scale) * 255
      pixels[i + 2] = NEUTRAL
      pixels[i + 3] = 255
    }
  }

  return { width, height, pixels, scale }
}
