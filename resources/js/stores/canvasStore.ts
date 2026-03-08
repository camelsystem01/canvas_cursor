/**
 * canvasStore — Fabric.js 캔버스 인스턴스 및 상태 관리
 *
 * Stage 1 · Mission 1-2
 * 담당: Pinia 스토어, 캔버스 공유, 도구 액션
 */
import { defineStore } from 'pinia'
import { shallowRef, ref, computed } from 'vue'
import type { FabricObject } from 'fabric'
import {
  type Canvas,
  Rect,
  Circle,
  Triangle,
  Line,
  Textbox,
  FabricImage,
  Group,
} from 'fabric'

export type ToolId = 'rect' | 'circle' | 'triangle' | 'line' | 'text'

/** 선택된 객체의 속성 스냅샷 (PropertyPanel 양방향 바인딩용) */
export interface SelectedProps {
  left: number
  top: number
  width: number
  height: number
  angle: number
  opacity: number
  fill: string
  stroke: string
  strokeWidth: number
  fontSize?: number
  fontFamily?: string
  fontWeight?: string
  fontStyle?: string
  textAlign?: string
  charSpacing?: number
  lineHeight?: number
  underline?: boolean
  linethrough?: boolean
  textBackgroundColor?: string
}

function getPropsFromObject(obj: FabricObject): SelectedProps {
  const fill = typeof obj.fill === 'string' ? obj.fill : '#000000'
  const stroke = typeof obj.stroke === 'string' ? obj.stroke : ''
  const t = obj as any
  return {
    left: Math.round(obj.left ?? 0),
    top: Math.round(obj.top ?? 0),
    width: Math.round(obj.width ?? 0),
    height: Math.round(obj.height ?? 0),
    angle: Math.round(obj.angle ?? 0),
    opacity: Math.round((obj.opacity ?? 1) * 100) / 100,
    fill,
    stroke,
    strokeWidth: obj.strokeWidth ?? 0,
    fontSize: t.fontSize,
    fontFamily: t.fontFamily,
    fontWeight: t.fontWeight,
    fontStyle: t.fontStyle,
    textAlign: t.textAlign,
    charSpacing: t.charSpacing ?? 0,
    lineHeight: t.lineHeight ?? 1.16,
    underline: t.underline ?? false,
    linethrough: t.linethrough ?? false,
    textBackgroundColor: t.textBackgroundColor ?? '',
  }
}

const MAX_HISTORY = 50

/** Stage 2 Mission 2-5: 템플릿 로드용 타입 */
export interface TemplateData {
  width: number
  height: number
  data: Record<string, unknown>
}

export const useCanvasStore = defineStore('canvas', () => {
  const canvas = shallowRef<Canvas | null>(null)
  const canvasWidth = ref(800)
  const canvasHeight = ref(600)
  /** Stage 3 Mission 3-3: 프로젝트 ID (저장용) */
  const projectId = ref<number | null>(null)
  /** Stage 3 Mission 3-3: 초기 로드할 캔버스 데이터 */
  const initialCanvasData = ref<Record<string, unknown> | null>(null)
  const selectedObject = shallowRef<FabricObject | null>(null)
  const selectedProps = ref<SelectedProps | null>(null)
  const layerVersion = ref(0)
  const history = ref<string[]>([])
  const historyIndex = ref(-1)
  const zoom = ref(1)

  function setZoomValue(value: number) {
    zoom.value = Math.min(4, Math.max(0.1, value))
  }

  function resetViewport() {
    const c = canvas.value
    if (!c) return
    c.setZoom(1)
    c.viewportTransform = [1, 0, 0, 1, 0, 0]
    zoom.value = 1
    c.requestRenderAll()
  }

  /** 가이드라인 제외한 JSON (저장/히스토리용) */
  function getCanvasJSON() {
    const c = canvas.value
    if (!c) return null
    const data = c.toJSON() as { objects?: Array<{ data?: { isGuide?: boolean } }> }
    if (data.objects) {
      data.objects = data.objects.filter((o) => !o.data?.isGuide)
    }
    return data
  }

  function pushHistoryState() {
    const data = getCanvasJSON()
    if (!data) return
    const json = JSON.stringify(data)
    if (historyIndex.value < history.value.length - 1) {
      history.value = history.value.slice(0, historyIndex.value + 1)
    }
    history.value.push(json)
    if (history.value.length > MAX_HISTORY) history.value.shift()
    historyIndex.value = history.value.length - 1
  }

  function undo() {
    if (historyIndex.value <= 0) return
    historyIndex.value--
    const c = canvas.value
    if (!c) return
    try {
      const data = JSON.parse(history.value[historyIndex.value])
      c.loadFromJSON(data).then(() => {
        c.renderAll()
        updateSelection(c.getActiveObject() ?? null)
        layerVersion.value++
      })
    } catch (e) {
      console.error('Undo 실패:', e)
    }
  }

  function redo() {
    if (historyIndex.value >= history.value.length - 1) return
    historyIndex.value++
    const c = canvas.value
    if (!c) return
    try {
      const data = JSON.parse(history.value[historyIndex.value])
      c.loadFromJSON(data).then(() => {
        c.renderAll()
        updateSelection(c.getActiveObject() ?? null)
        layerVersion.value++
      })
    } catch (e) {
      console.error('Redo 실패:', e)
    }
  }

  const canUndo = computed(() => historyIndex.value > 0)
  const canRedo = computed(
    () => historyIndex.value < history.value.length - 1 && history.value.length > 0
  )

  function bumpLayerVersion() {
    layerVersion.value++
  }

  /** Stage 3 Mission 3-3: 프로젝트 컨텍스트 설정 (에디터 진입 시) */
  function setProjectContext(id: number, width: number, height: number, data?: Record<string, unknown> | null) {
    projectId.value = id
    canvasWidth.value = width
    canvasHeight.value = height
    initialCanvasData.value = data ?? null
  }

  /** Stage 3 Mission 3-3: 초기 데이터 로드 (캔버스 생성 후 호출) */
  function loadInitialDataIfAny() {
    const c = canvas.value
    const data = initialCanvasData.value
    if (!c || !data) return
    c.loadFromJSON(data).then(() => {
      c.renderAll()
      updateSelection(null)
      pushHistoryState()
      initialCanvasData.value = null
    })
  }

  /** Stage 3 Mission 3-3: 프로젝트 컨텍스트 초기화 (에디터 이탈 시) */
  function clearProjectContext() {
    projectId.value = null
    initialCanvasData.value = null
  }

  function setCanvas(c: Canvas | null) {
    canvas.value = c
    if (!c) {
      selectedObject.value = null
      selectedProps.value = null
    } else {
      pushHistoryState()
    }
  }

  function updateSelection(obj: FabricObject | null) {
    selectedObject.value = obj
    selectedProps.value = obj ? getPropsFromObject(obj) : null
  }

  function updateObjectProperty(key: string, value: number | string | boolean) {
    const obj = selectedObject.value
    const c = canvas.value
    if (!obj || !c) return
    obj.set(key as any, value)
    selectedProps.value = obj ? getPropsFromObject(obj) : null
    c.renderAll()
  }

  function addObject(toolId: ToolId) {
    switch (toolId) {
      case 'rect':
        addRect()
        break
      case 'circle':
        addCircle()
        break
      case 'triangle':
        addTriangle()
        break
      case 'line':
        addLine()
        break
      case 'text':
        addText()
        break
    }
  }

  function addRect() {
    const c = canvas.value
    if (!c) return
    const rect = new Rect({
      left: c.width! / 2 - 60,
      top: c.height! / 2 - 40,
      width: 120,
      height: 80,
      fill: '#4F46E5',
      stroke: '#3730A3',
      strokeWidth: 2,
    })
    c.add(rect)
    c.setActiveObject(rect)
    c.renderAll()
    pushHistoryState()
    layerVersion.value++
  }

  function addCircle() {
    const c = canvas.value
    if (!c) return
    const circle = new Circle({
      left: c.width! / 2 - 60,
      top: c.height! / 2 - 60,
      radius: 60,
      fill: '#10B981',
      stroke: '#059669',
      strokeWidth: 2,
    })
    c.add(circle)
    c.setActiveObject(circle)
    c.renderAll()
    pushHistoryState()
    layerVersion.value++
  }

  function addTriangle() {
    const c = canvas.value
    if (!c) return
    const triangle = new Triangle({
      left: c.width! / 2 - 50,
      top: c.height! / 2 - 50,
      width: 100,
      height: 100,
      fill: '#F59E0B',
      stroke: '#D97706',
      strokeWidth: 2,
    })
    c.add(triangle)
    c.setActiveObject(triangle)
    c.renderAll()
    pushHistoryState()
    layerVersion.value++
  }

  function addLine() {
    const c = canvas.value
    if (!c) return
    const centerX = c.width! / 2
    const centerY = c.height! / 2
    const line = new Line(
      [centerX - 50, centerY - 50, centerX + 50, centerY + 50],
      { stroke: '#6366F1', strokeWidth: 4 }
    )
    c.add(line)
    c.setActiveObject(line)
    c.renderAll()
    pushHistoryState()
    layerVersion.value++
  }

  function addText() {
    const c = canvas.value
    if (!c) return
    const text = new Textbox('텍스트를 입력하세요', {
      left: c.width! / 2 - 100,
      top: c.height! / 2 - 20,
      width: 200,
      fontSize: 24,
      fontFamily: 'Pretendard Variable',
      fill: '#1F2937',
      splitByGrapheme: true,
      editable: true,
    })
    c.add(text)
    c.setActiveObject(text)
    c.renderAll()
    pushHistoryState()
    layerVersion.value++
  }

  function addImage(url: string): Promise<void> {
    const c = canvas.value
    if (!c) return Promise.resolve()
    return FabricImage.fromURL(url).then((img) => {
      const w = img.width ?? 1
      const h = img.height ?? 1
      const scale = Math.min(200 / w, 200 / h, 1)
      img.scale(scale)
      img.set({
        left: c.width! / 2 - (w * scale) / 2,
        top: c.height! / 2 - (h * scale) / 2,
      })
      c.add(img)
      c.setActiveObject(img)
      c.renderAll()
      pushHistoryState()
      layerVersion.value++
    })
  }

  function addImageFromFile(file: File) {
    const url = URL.createObjectURL(file)
    addImage(url).finally(() => URL.revokeObjectURL(url))
  }

  function deleteSelected() {
    const c = canvas.value
    if (!c) return
    const active = c.getActiveObject()
    if (active) {
      c.remove(active)
      c.discardActiveObject()
      c.renderAll()
      pushHistoryState()
      layerVersion.value++
    }
  }

  /** JSON 파일로 다운로드 */
  function saveToJSON() {
    const data = getCanvasJSON()
    if (!data) return
    const json = JSON.stringify(data, null, 2)
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `canvas-${Date.now()}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  /** JSON 파일에서 불러오기 */
  function loadFromFile(file: File) {
    const c = canvas.value
    if (!c) return
    const reader = new FileReader()
    reader.onload = (e) => {
      const text = e.target?.result as string
      if (!text) return
      try {
        const data = JSON.parse(text)
        c.loadFromJSON(data).then(() => {
          c.renderAll()
          updateSelection(null)
        })
      } catch (err) {
        console.error('JSON 파싱 실패:', err)
      }
    }
    reader.readAsText(file)
  }

  /** Stage 3 Mission 3-5: DPI → multiplier (72 DPI = 1x) */
  function dpiToMultiplier(dpi: number): number {
    return dpi / 72
  }

  /** PNG 이미지로 다운로드 (기본 72 DPI, 하위 호환) */
  function exportPNG(multiplier = 1) {
    const c = canvas.value
    if (!c) return
    const dataUrl = c.toDataURL({ format: 'png', quality: 1, multiplier })
    const a = document.createElement('a')
    a.href = dataUrl
    a.download = `canvas-${Date.now()}.png`
    a.click()
  }

  /** JPEG 이미지로 다운로드 */
  function exportJPEG(multiplier: number, quality: number) {
    const c = canvas.value
    if (!c) return
    const dataUrl = c.toDataURL({ format: 'jpeg', quality, multiplier })
    const a = document.createElement('a')
    a.href = dataUrl
    a.download = `canvas-${Date.now()}.jpg`
    a.click()
  }

  /** SVG로 다운로드 */
  function exportSVG() {
    const c = canvas.value
    if (!c) return
    const svg = c.toSVG()
    const blob = new Blob([svg], { type: 'image/svg+xml' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `canvas-${Date.now()}.svg`
    a.click()
    URL.revokeObjectURL(url)
  }

  /** PDF로 다운로드 (jsPDF, 고해상도 PNG 삽입) */
  async function exportPDF(multiplier: number): Promise<void> {
    const c = canvas.value
    if (!c) return
    const dataUrl = c.toDataURL({ format: 'png', quality: 1, multiplier })
    const { jsPDF } = await import('jspdf')
    const w = (c.width ?? 800) * multiplier
    const h = (c.height ?? 600) * multiplier
    const pdf = new jsPDF({
      orientation: w > h ? 'landscape' : 'portrait',
      unit: 'px',
      format: [w, h],
    })
    pdf.addImage(dataUrl, 'PNG', 0, 0, w, h)
    pdf.save(`canvas-${Date.now()}.pdf`)
  }

  /** Stage 2 Mission 2-5: 캔버스 크기 변경 */
  function setCanvasSize(w: number, h: number) {
    canvasWidth.value = w
    canvasHeight.value = h
    const c = canvas.value
    if (c) {
      c.setDimensions({ width: w, height: h })
      c.renderAll()
    }
  }

  /** Stage 2 Mission 2-5: 템플릿 로드 */
  function loadTemplate(template: TemplateData) {
    const c = canvas.value
    if (!c) return
    setCanvasSize(template.width, template.height)
    c.loadFromJSON(template.data).then(() => {
      c.renderAll()
      updateSelection(null)
      pushHistoryState()
      layerVersion.value++
    })
  }

  /** 캔버스 초기화 */
  function clearCanvas() {
    const c = canvas.value
    if (!c) return
    c.clear()
    c.backgroundColor = '#ffffff'
    c.renderAll()
    updateSelection(null)
  }

  /** Stage 2 Mission 2-4: 클립보드 */
  const clipboard = shallowRef<FabricObject[] | null>(null)
  const PASTE_OFFSET = 10

  function getSelectedObjects(): FabricObject[] {
    const c = canvas.value
    if (!c) return []
    const active = c.getActiveObject()
    if (!active) return []
    const a = active as FabricObject & { multiSelectionStacking?: unknown; getObjects?: () => FabricObject[] }
    if (a.multiSelectionStacking !== undefined && a.getObjects) {
      return a.getObjects()
    }
    return [active]
  }

  function copySelected() {
    const c = canvas.value
    if (!c) return
    const objs = getSelectedObjects()
    if (objs.length === 0) return
    Promise.all(objs.map((o) => o.clone())).then((clones) => {
      clipboard.value = clones
    })
  }

  function pasteClipboard() {
    pasteClipboardSync()
  }

  async function pasteClipboardSync() {
    const c = canvas.value
    if (!c || !clipboard.value?.length) return
    const { ActiveSelection } = await import('fabric')
    const clones = await Promise.all(clipboard.value.map((o) => o.clone()))
    clones.forEach((obj) => {
      obj.set({
        left: (obj.left ?? 0) + PASTE_OFFSET,
        top: (obj.top ?? 0) + PASTE_OFFSET,
      })
      c.add(obj)
    })
    c.discardActiveObject()
    if (clones.length === 1) {
      c.setActiveObject(clones[0])
    } else {
      const sel = new ActiveSelection(clones, { canvas: c })
      c.setActiveObject(sel)
    }
    c.renderAll()
    pushHistoryState()
    layerVersion.value++
    updateSelection(c.getActiveObject() ?? null)
  }

  function duplicateSelected() {
    copySelected()
    setTimeout(() => pasteClipboardSync(), 50)
  }

  function bringToFront() {
    const c = canvas.value
    if (!c) return
    const active = c.getActiveObject()
    if (active) {
      c.bringObjectToFront(active)
      c.renderAll()
      pushHistoryState()
      layerVersion.value++
    }
  }

  function sendToBack() {
    const c = canvas.value
    if (!c) return
    const active = c.getActiveObject()
    if (active) {
      c.sendObjectToBack(active)
      c.renderAll()
      pushHistoryState()
      layerVersion.value++
    }
  }

  function bringForward() {
    const c = canvas.value
    if (!c) return
    const active = c.getActiveObject()
    if (active) {
      c.bringObjectForward(active)
      c.renderAll()
      pushHistoryState()
      layerVersion.value++
    }
  }

  function sendBackward() {
    const c = canvas.value
    if (!c) return
    const active = c.getActiveObject()
    if (active) {
      c.sendObjectBackwards(active)
      c.renderAll()
      pushHistoryState()
      layerVersion.value++
    }
  }

  function groupSelected() {
    const c = canvas.value
    if (!c) return
    const active = c.getActiveObject() as FabricObject & { multiSelectionStacking?: unknown; getObjects?: () => FabricObject[] }
    if (!active || active.multiSelectionStacking === undefined) return
    const objs = active.getObjects?.() ?? []
    if (objs.length < 2) return
    c.discardActiveObject()
    objs.forEach((o) => c.remove(o))
    const group = new Group(objs)
    c.add(group)
    c.setActiveObject(group)
    c.renderAll()
    pushHistoryState()
    layerVersion.value++
    updateSelection(group)
  }

  function ungroupSelected() {
    const c = canvas.value
    if (!c) return
    const active = c.getActiveObject() as FabricObject & { type?: string; getObjects?: () => FabricObject[]; exitGroup?: (o: FabricObject) => void }
    if (!active || active.type !== 'group') return
    const objs = active.getObjects?.() ?? []
    objs.forEach((o) => {
      active.exitGroup?.(o)
      c.add(o)
    })
    c.remove(active)
    c.discardActiveObject()
    if (objs.length > 0) c.setActiveObject(objs[0])
    c.renderAll()
    pushHistoryState()
    layerVersion.value++
    updateSelection(c.getActiveObject() ?? null)
  }

  function lockSelected() {
    const objs = getSelectedObjects()
    objs.forEach((o) => {
      o.selectable = false
      o.evented = false
    })
    canvas.value?.renderAll()
    layerVersion.value++
  }

  function unlockSelected() {
    const objs = getSelectedObjects()
    objs.forEach((o) => {
      o.selectable = true
      o.evented = true
    })
    canvas.value?.renderAll()
    layerVersion.value++
  }

  function selectAll() {
    selectAllSync()
  }

  async function selectAllSync() {
    const c = canvas.value
    if (!c) return
    const objs = c.getObjects().filter((o) => !(o as { data?: { isGuide?: boolean } }).data?.isGuide)
    if (objs.length === 0) return
    if (objs.length === 1) {
      c.setActiveObject(objs[0])
    } else {
      const { ActiveSelection } = await import('fabric')
      const sel = new ActiveSelection(objs, { canvas: c })
      c.setActiveObject(sel)
    }
    c.renderAll()
    updateSelection(c.getActiveObject() ?? null)
  }

  function moveSelected(dx: number, dy: number) {
    const objs = getSelectedObjects()
    objs.forEach((o) => {
      o.set({ left: (o.left ?? 0) + dx, top: (o.top ?? 0) + dy })
      o.setCoords?.()
    })
    canvas.value?.renderAll()
    pushHistoryState()
    updateSelection(canvas.value?.getActiveObject() ?? null)
  }

  const canGroup = computed(() => {
    const objs = getSelectedObjects()
    return objs.length >= 2
  })

  const canUngroup = computed(() => {
    const active = canvas.value?.getActiveObject() as FabricObject & { type?: string }
    return active?.type === 'group'
  })

  const hasSelection = computed(() => getSelectedObjects().length > 0)

  const hasClipboard = computed(() => (clipboard.value?.length ?? 0) > 0)

  return {
    canvas,
    canvasWidth,
    canvasHeight,
    setCanvasSize,
    loadTemplate,
    getCanvasJSON,
    setProjectContext,
    loadInitialDataIfAny,
    clearProjectContext,
    zoom,
    setZoomValue,
    resetViewport,
    setCanvas,
    selectedObject,
    selectedProps,
    layerVersion,
    bumpLayerVersion,
    pushHistoryState,
    undo,
    redo,
    canUndo,
    canRedo,
    updateSelection,
    updateObjectProperty,
    addObject,
    addRect,
    addCircle,
    addTriangle,
    addLine,
    addText,
    addImage,
    addImageFromFile,
    deleteSelected,
    saveToJSON,
    loadFromFile,
    exportPNG,
    dpiToMultiplier,
    exportJPEG,
    exportSVG,
    exportPDF,
    clearCanvas,
    copySelected,
    pasteClipboard,
    duplicateSelected,
    bringToFront,
    sendToBack,
    bringForward,
    sendBackward,
    groupSelected,
    ungroupSelected,
    lockSelected,
    unlockSelected,
    selectAll,
    moveSelected,
    canGroup,
    canUngroup,
    hasSelection,
    hasClipboard,
  }
})
