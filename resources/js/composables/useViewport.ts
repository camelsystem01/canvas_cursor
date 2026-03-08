/**
 * useViewport — 줌/패닝 뷰포트 제어
 *
 * Stage 2 · Mission 2-3
 * 담당: 줌 10%~400%, 패닝, 리셋
 */
import { ref, computed } from 'vue'
import type { Canvas } from 'fabric'

const MIN_ZOOM = 0.1
const MAX_ZOOM = 4
const ZOOM_STEP = 0.1

export function useViewport() {
  const zoom = ref(1)
  const isPanning = ref(false)
  const vpStart = ref([1, 0, 0, 1, 0, 0] as number[])

  const zoomPercent = computed(() => Math.round(zoom.value * 100))

  function setZoomFromCanvas(canvas: Canvas | null) {
    if (!canvas) return
    zoom.value = canvas.getZoom()
  }

  function zoomToPoint(canvas: Canvas | null, point: { x: number; y: number } | import('fabric').Point, delta: number) {
    if (!canvas) return
    const newZoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom.value + delta))
    canvas.zoomToPoint(point as import('fabric').Point, newZoom)
    zoom.value = newZoom
    canvas.requestRenderAll()
  }

  function setZoom(canvas: Canvas | null, value: number) {
    if (!canvas) return
    const newZoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, value))
    canvas.setZoom(newZoom)
    zoom.value = newZoom
    canvas.requestRenderAll()
  }

  function resetZoom(canvas: Canvas | null) {
    if (!canvas) return
    canvas.setZoom(1)
    canvas.viewportTransform = [1, 0, 0, 1, 0, 0]
    zoom.value = 1
    canvas.requestRenderAll()
  }

  function startPan(canvas: Canvas | null) {
    if (!canvas) return
    isPanning.value = true
    vpStart.value = [...(canvas.viewportTransform ?? [1, 0, 0, 1, 0, 0])]
  }

  function doPan(canvas: Canvas | null, dx: number, dy: number) {
    if (!canvas || !isPanning.value) return
    const vp = canvas.viewportTransform ?? [1, 0, 0, 1, 0, 0]
    vp[4] = vpStart.value[4] + dx
    vp[5] = vpStart.value[5] + dy
    canvas.requestRenderAll()
  }

  function endPan() {
    isPanning.value = false
  }

  return {
    zoom,
    zoomPercent,
    isPanning,
    MIN_ZOOM,
    MAX_ZOOM,
    ZOOM_STEP,
    setZoomFromCanvas,
    zoomToPoint,
    setZoom,
    resetZoom,
    startPan,
    doPan,
    endPan,
  }
}
