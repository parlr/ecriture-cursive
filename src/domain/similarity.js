export const PASS_THRESHOLD = 0.8

function dilate(mask, width, height, radius) {
  const out = new Uint8Array(mask.length)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (!mask[y * width + x]) continue
      for (let dy = -radius; dy <= radius; dy++) {
        const yy = y + dy
        if (yy < 0 || yy >= height) continue
        for (let dx = -radius; dx <= radius; dx++) {
          const xx = x + dx
          if (xx >= 0 && xx < width) out[yy * width + xx] = 1
        }
      }
    }
  }
  return out
}

function coverage(inner, outer) {
  let total = 0
  let covered = 0
  for (let i = 0; i < inner.length; i++) {
    if (!inner[i]) continue
    total++
    if (outer[i]) covered++
  }
  return total === 0 ? 0 : covered / total
}

/**
 * Scores how well a drawing follows a model, from 0 to 1.
 * Recall: share of the model the drawing reaches. Precision: share of the drawing on the model.
 * Both forgive `tolerance` pixels. The score is their harmonic mean.
 */
export function compareMasks(model, drawn, { width, height, tolerance }) {
  const recall = coverage(model, dilate(drawn, width, height, tolerance))
  const precision = coverage(drawn, dilate(model, width, height, tolerance))
  if (recall + precision === 0) return 0
  return (2 * recall * precision) / (recall + precision)
}
