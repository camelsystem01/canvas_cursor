<script setup lang="ts">
/**
 * EditorLayout.vue — 3열 에디터 레이아웃
 *
 * Stage 1 · Mission 1-2
 * Stage 2 · Mission 2-4: 단축키, 우클릭 메뉴
 */
import { ref, onMounted, onUnmounted } from 'vue'
import ToolBar from './ToolBar.vue'
import ExportModal from './ExportModal.vue'
import TemplatePanel from './TemplatePanel.vue'
import AssetPanel from './AssetPanel.vue'
import LayerPanel from './LayerPanel.vue'
import CanvasEditor from './CanvasEditor.vue'
import PropertyPanel from './PropertyPanel.vue'
import StatusBar from './StatusBar.vue'
import ContextMenu from './ContextMenu.vue'
import ShortcutHelp from './ShortcutHelp.vue'
import { useCanvasStore } from '../stores/canvasStore'

const props = defineProps<{ onSave?: () => void; projectId?: number | null }>()
const store = useCanvasStore()
const leftTab = ref<'tools' | 'templates' | 'assets'>('tools')
const contextMenuVisible = ref(false)
const contextMenuX = ref(0)
const contextMenuY = ref(0)
const shortcutHelpVisible = ref(false)
const exportModalVisible = ref(false)

function onContextMenu(e: MouseEvent) {
  contextMenuX.value = e.clientX
  contextMenuY.value = e.clientY
  contextMenuVisible.value = true
}

function handleKeydown(e: KeyboardEvent) {
  const target = e.target as HTMLElement
  const inInput = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA'

  if (e.key === '?' || (e.ctrlKey && e.key === '/')) {
    e.preventDefault()
    shortcutHelpVisible.value = !shortcutHelpVisible.value
    return
  }
  if (shortcutHelpVisible.value && e.key === 'Escape') {
    shortcutHelpVisible.value = false
    return
  }
  if (inInput) return

  if (e.ctrlKey && e.key === 's') {
    e.preventDefault()
    props.onSave?.()
    return
  }
  if (e.key === 'Delete' || e.key === 'Backspace') {
    e.preventDefault()
    store.deleteSelected()
  } else if (e.ctrlKey && e.key === 'z') {
    e.preventDefault()
    if (e.shiftKey) store.redo()
    else store.undo()
  } else if (e.ctrlKey && e.key === 'c') {
    e.preventDefault()
    store.copySelected()
  } else if (e.ctrlKey && e.key === 'v') {
    e.preventDefault()
    store.pasteClipboard()
  } else if (e.ctrlKey && e.key === 'd') {
    e.preventDefault()
    store.duplicateSelected()
  } else if (e.ctrlKey && e.key === 'a') {
    e.preventDefault()
    store.selectAll()
  } else if (e.ctrlKey && e.key === 'g') {
    e.preventDefault()
    if (e.shiftKey) store.ungroupSelected()
    else store.groupSelected()
  } else if (e.ctrlKey && e.key === ']') {
    e.preventDefault()
    store.bringForward()
  } else if (e.ctrlKey && e.key === '[') {
    e.preventDefault()
    store.sendBackward()
  } else if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
    e.preventDefault()
    const step = e.shiftKey ? 10 : 1
    const dx = e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0
    const dy = e.key === 'ArrowUp' ? -step : e.key === 'ArrowDown' ? step : 0
    if (dx || dy) store.moveSelected(dx, dy)
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
  <div class="flex h-screen bg-slate-100">
    <!-- 좌측 도구바 200px + 레이어 패널 -->
    <aside class="w-[200px] shrink-0 bg-white border-r border-slate-200 flex flex-col">
      <div class="flex border-b border-slate-200">
        <button
          type="button"
          class="flex-1 px-3 py-2 text-sm font-medium transition-colors"
          :class="leftTab === 'tools' ? 'bg-white text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-600 hover:bg-slate-50'"
          @click="leftTab = 'tools'"
        >
          도구
        </button>
        <button
          type="button"
          class="flex-1 px-3 py-2 text-sm font-medium transition-colors"
          :class="leftTab === 'templates' ? 'bg-white text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-600 hover:bg-slate-50'"
          @click="leftTab = 'templates'"
        >
          템플릿
        </button>
        <button
          type="button"
          class="flex-1 px-3 py-2 text-sm font-medium transition-colors"
          :class="leftTab === 'assets' ? 'bg-white text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-600 hover:bg-slate-50'"
          @click="leftTab = 'assets'"
        >
          에셋
        </button>
      </div>
      <div class="flex-1 overflow-auto">
        <ToolBar v-show="leftTab === 'tools'" @open-export="exportModalVisible = true" />
        <TemplatePanel v-show="leftTab === 'templates'" />
        <AssetPanel v-show="leftTab === 'assets'" />
      </div>
      <LayerPanel />
    </aside>

    <!-- 중앙 캔버스 + 상태바 -->
    <main class="flex-1 min-w-0 flex flex-col overflow-hidden">
      <div class="flex-1 overflow-auto flex items-center justify-center p-4">
        <CanvasEditor @contextmenu="onContextMenu" />
      </div>
      <StatusBar />
    </main>

    <!-- 우측 속성패널 280px -->
    <aside class="w-[280px] shrink-0 bg-white border-l border-slate-200">
      <PropertyPanel />
    </aside>

    <ContextMenu
      :visible="contextMenuVisible"
      :x="contextMenuX"
      :y="contextMenuY"
      @close="contextMenuVisible = false"
    />
    <ShortcutHelp
      :visible="shortcutHelpVisible"
      @close="shortcutHelpVisible = false"
    />
    <ExportModal
      :visible="exportModalVisible"
      :project-id="props.projectId ?? null"
      @close="exportModalVisible = false"
    />
  </div>
</template>
