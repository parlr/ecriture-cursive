const prevent = (event: Event) => event.preventDefault()

/**
 * Safari ignores `user-scalable=no` and keeps its own pinch gesture: cancel it.
 * The viewport and the CSS in main.css block zoom in the other browsers.
 * Returns a function that unlocks zoom again.
 */
export function lockZoom(doc: Document = document): () => void {
  doc.addEventListener('gesturestart', prevent, { passive: false })
  return () => doc.removeEventListener('gesturestart', prevent)
}
