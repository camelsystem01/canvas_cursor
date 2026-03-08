/**
 * useHistory — Undo/Redo (Command Pattern)
 *
 * Stage 2 · Mission 2-1
 * 담당: History 스택 최대 50개, Ctrl+Z / Ctrl+Shift+Z
 */
import { ref, watch } from 'vue'
import type { Canvas } from 'fabric'

const MAX_HISTORY = 50

export function useHistory(canvas: { value: Canvas | null }) {
  const history = ref<string[]>([])
  const historyIndex = ref(-1)

  function pushState() {
    const c = canvas.value
    if (!c) return
    const json = JSON.stringify(c.toJSON())
    // 현재 인덱스 이후의 히스토리 제거 (새 작업 시 redo 분기 삭제)
    if (historyIndex.value < history.value.length - 1) {
      history.value = history.value.slice(0, historyIndex.value + 1)
    }
    history.value.push(json)
    if (history.value.length > MAX_HISTORY) {
      history.value.shift()
    } else {
      historyIndex.value = history.value.length - 1
    }
  }

  function undo() {
    if (historyIndex.value <= 0) return
    historyIndex.value--
    restoreState(history.value[historyIndex.value])
  }

  function redo() {
    if (historyIndex.value >= history.value.length - 1) return
    historyIndex.value++
    restoreState(history.value[historyIndex.value])
  }

  function restoreState(jsonStr: string) {
    const c = canvas.value
    if (!c) return
    try {
      const data = JSON.parse(jsonStr)
      c.loadFromJSON(data).then(() => c.renderAll())
    } catch (e) {
      console.error('History restore 실패:', e)
    }
  }

  const canUndo = ref(false)
  const canRedo = ref(false)

  watch(
    [history, historyIndex],
    () => {
      canUndo.value = historyIndex.value > 0
      canRedo.value = historyIndex.value < history.value.length - 1 && history.value.length > 0
    },
    { immediate: true }
  )

  return { pushState, undo, redo, canUndo, canRedo }
}
