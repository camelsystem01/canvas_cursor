<script setup lang="ts">
/**
 * CanvasEditor.vue — Fabric.js 캔버스 에디터
 *
 * Stage 1 · Mission 1-1, 1-2
 * Stage 2 · Mission 2-3: 줌/패닝, 보조선, 스냅
 * Stage 2 · Mission 2-4: 우클릭 메뉴
 */
import { onMounted, onUnmounted, ref, computed } from 'vue'
import { Canvas, Line } from 'fabric'
import { useCanvasStore } from '../stores/canvasStore'

const emit = defineEmits<{ contextmenu: [e: MouseEvent] }>()

const canvasEl = ref<HTMLCanvasElement | null>(null)
const viewportRef = ref<HTMLDivElement | null>(null)
let fabricCanvas: Canvas | null = null
const store = useCanvasStore()

const SNAP_THRESHOLD = 5
const GUIDE_COLOR = '#3b82f6'

const rulerTicksX = computed(() => Math.ceil(store.canvasWidth / 10) + 1)
const rulerTicksY = computed(() => Math.ceil(store.canvasHeight / 10) + 1)

function onWheel(e: WheelEvent) {
  const c = store.canvas
  if (!c) return
  e.preventDefault()
  const point = c.getScenePoint(e as unknown as MouseEvent)
  const delta = e.deltaY > 0 ? -0.1 : 0.1
  const newZoom = Math.min(4, Math.max(0.1, c.getZoom() + delta))
  c.zoomToPoint(point, newZoom)
  store.setZoomValue(newZoom)
}

let panStart = { x: 0, y: 0 }
let vpStart: number[] = []

const spacePressed = ref(false)

function onMouseDown(e: MouseEvent) {
  if (e.button !== 0 || !spacePressed.value) return
  const c = store.canvas
  if (!c) return
  e.preventDefault()
  panStart = { x: e.clientX, y: e.clientY }
  vpStart = [...(c.viewportTransform ?? [1, 0, 0, 1, 0, 0])]
  ;(c as unknown as { _isPanning?: boolean })._isPanning = true
}

function onMouseMove(e: MouseEvent) {
  const c = store.canvas
  if (!c || !(c as unknown as { _isPanning?: boolean })._isPanning) return
  const dx = e.clientX - panStart.x
  const dy = e.clientY - panStart.y
  const vp = c.viewportTransform ?? [1, 0, 0, 1, 0, 0]
  vp[4] = vpStart[4] + dx
  vp[5] = vpStart[5] + dy
  panStart = { x: e.clientX, y: e.clientY }
  vpStart = [...vp]
  c.requestRenderAll()
}

function onMouseUp() {
  const c = store.canvas
  if (c) (c as unknown as { _isPanning?: boolean })._isPanning = false
}

function removeGuides(canvas: Canvas) {
  const objects = canvas.getObjects()
  objects
    .filter((o: unknown) => (o as { data?: { isGuide?: boolean } }).data?.isGuide)
    .forEach((o) => canvas.remove(o))
}

function addGuideLine(canvas: Canvas, x1: number, y1: number, x2: number, y2: number) {
  const line = new Line([x1, y1, x2, y2], {
    stroke: GUIDE_COLOR,
    strokeWidth: 1,
    selectable: false,
    evented: false,
    data: { isGuide: true },
  })
  canvas.add(line)
  canvas.sendObjectToBack(line)
}

function setupSnap(canvas: Canvas) {
  canvas.on('object:moving', (e) => {
    const obj = e.target
    if (!obj) return
    removeGuides(canvas)
    const objects = canvas.getObjects().filter((o) => o !== obj && !(o as { data?: { isGuide?: boolean } }).data?.isGuide)
    const br = obj.getBoundingRect()
    const left = br.left
    const top = br.top
    const right = left + br.width
    const bottom = top + br.height
    const centerX = left + br.width / 2
    const centerY = top + br.height / 2
    let snappedX = left
    let snappedY = top
    let hasSnap = false

    for (const o of objects) {
      const r = o.getBoundingRect()
      const ol = r.left
      const ot = r.top
      const or = ol + r.width
      const ob = ot + r.height
      const ocx = ol + r.width / 2
      const ocy = ot + r.height / 2

      if (Math.abs(left - ol) < SNAP_THRESHOLD) {
        snappedX = ol
        addGuideLine(canvas, ol, 0, ol, canvas.height ?? 600)
        hasSnap = true
      }
      if (Math.abs(right - or) < SNAP_THRESHOLD) {
        snappedX = or - br.width
        addGuideLine(canvas, or, 0, or, canvas.height ?? 600)
        hasSnap = true
      }
      if (Math.abs(centerX - ocx) < SNAP_THRESHOLD) {
        snappedX = ocx - br.width / 2
        addGuideLine(canvas, ocx, 0, ocx, canvas.height ?? 600)
        hasSnap = true
      }
      if (Math.abs(left - canvas.width! / 2) < SNAP_THRESHOLD) {
        snappedX = canvas.width! / 2 - br.width / 2
        addGuideLine(canvas, canvas.width! / 2, 0, canvas.width! / 2, canvas.height ?? 600)
        hasSnap = true
      }
      if (Math.abs(top - ot) < SNAP_THRESHOLD) {
        snappedY = ot
        addGuideLine(canvas, 0, ot, canvas.width ?? 800, ot)
        hasSnap = true
      }
      if (Math.abs(bottom - ob) < SNAP_THRESHOLD) {
        snappedY = ob - br.height
        addGuideLine(canvas, 0, ob, canvas.width ?? 800, ob)
        hasSnap = true
      }
      if (Math.abs(centerY - ocy) < SNAP_THRESHOLD) {
        snappedY = ocy - br.height / 2
        addGuideLine(canvas, 0, ocy, canvas.width ?? 800, ocy)
        hasSnap = true
      }
      if (Math.abs(top - canvas.height! / 2) < SNAP_THRESHOLD) {
        snappedY = canvas.height! / 2 - br.height / 2
        addGuideLine(canvas, 0, canvas.height! / 2, canvas.width ?? 800, canvas.height! / 2)
        hasSnap = true
      }
    }

    if (hasSnap) {
      obj.set({ left: snappedX, top: snappedY })
    }
  })
  canvas.on('object:modified', () => removeGuides(canvas))
}

function onKeyDown(e: KeyboardEvent) {
  const target = e.target as HTMLElement
  if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') return
  if (e.code === 'Space') {
    e.preventDefault()
    spacePressed.value = true
  }
}

function onKeyUp(e: KeyboardEvent) {
  if (e.code === 'Space') {
    spacePressed.value = false
    const c = store.canvas
    if (c) (c as unknown as { _isPanning?: boolean })._isPanning = false
  }
}

function onContextMenu(e: MouseEvent) {
  if (e.button !== 2) return
  e.preventDefault()
  emit('contextmenu', e)
}

onMounted(() => {
  window.addEventListener('keydown', onKeyDown)
  window.addEventListener('keyup', onKeyUp)
  if (!canvasEl.value) return

  fabricCanvas = new Canvas(canvasEl.value, {
    width: store.canvasWidth as number,
    height: store.canvasHeight as number,
    backgroundColor: '#ffffff',
  })

  store.setCanvas(fabricCanvas)
  setupSnap(fabricCanvas)

  const syncSelection = () => {
    const active = fabricCanvas!.getActiveObject()
    store.updateSelection(active ?? null)
  }
  fabricCanvas.on('selection:created', syncSelection)
  fabricCanvas.on('selection:updated', syncSelection)
  fabricCanvas.on('selection:cleared', syncSelection)
  let modifyTimer: ReturnType<typeof setTimeout> | null = null
  fabricCanvas.on('object:modified', () => {
    syncSelection()
    if (modifyTimer) clearTimeout(modifyTimer)
    modifyTimer = setTimeout(() => {
      store.pushHistoryState()
      modifyTimer = null
    }, 300)
  })

  store.loadInitialDataIfAny()
  fabricCanvas.renderAll()
})

onUnmounted(() => {
  window.removeEventListener('keydown', onKeyDown)
  window.removeEventListener('keyup', onKeyUp)
  store.setCanvas(null)
  if (fabricCanvas) {
    fabricCanvas.dispose()
    fabricCanvas = null
  }
})
</script>

<template>
  <div class="flex flex-col flex-1 min-h-0">
    <!-- 눈금자 + 캔버스 -->
    <div
      ref="viewportRef"
      class="flex-1 overflow-auto flex items-center justify-center p-4"
      @wheel.prevent="onWheel"
      @mousedown="onMouseDown"
      @mousemove="onMouseMove"
      @mouseup="onMouseUp"
      @mouseleave="onMouseUp"
      @contextmenu.prevent="onContextMenu"
    >
      <div class="relative">
        <!-- 상단 눈금자 -->
        <div
          class="absolute left-0 right-0 h-6 border-b border-slate-300 bg-slate-50 flex text-[10px] text-slate-500"
          style="margin-left: 24px"
        >
          <template v-for="i in rulerTicksX" :key="i">
            <span
              v-if="(i - 1) % 10 === 0"
              class="absolute"
              :style="{ left: `${(i - 1) * 10}px`, top: '2px' }"
            >
              {{ (i - 1) * 10 }}
            </span>
          </template>
        </div>
        <!-- 좌측 눈금자 -->
        <div
          class="absolute top-0 bottom-0 w-6 border-r border-slate-300 bg-slate-50 flex flex-col text-[10px] text-slate-500"
          style="margin-top: 24px"
        >
          <template v-for="i in rulerTicksY" :key="i">
            <span
              v-if="(i - 1) % 10 === 0"
              class="absolute"
              :style="{ top: `${24 + (i - 1) * 10}px`, left: '2px' }"
            >
              {{ (i - 1) * 10 }}
            </span>
          </template>
        </div>
        <!-- 캔버스 (눈금자 오프셋) -->
        <div class="ml-6 mt-6 flex justify-center items-center bg-slate-100 rounded border border-slate-200 p-2">
          <canvas
            ref="canvasEl"
            :width="store.canvasWidth"
            :height="store.canvasHeight"
          />
        </div>
      </div>
    </div>
  </div>
</template>
