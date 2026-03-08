<script setup lang="ts">
/**
 * ToolBar.vue — 좌측 도구 상자
 *
 * Stage 1 · Mission 1-2
 * 담당: 6개 도구 버튼 (사각형, 원, 삼각형, 선, 텍스트, 이미지)
 */
import { useCanvasStore } from '../stores/canvasStore'

const store = useCanvasStore()

const tools = [
  { id: 'rect', label: '사각형', icon: '▭' },
  { id: 'circle', label: '원', icon: '●' },
  { id: 'triangle', label: '삼각형', icon: '△' },
  { id: 'line', label: '선', icon: '—' },
  { id: 'text', label: '텍스트', icon: 'T' },
  { id: 'image', label: '이미지', icon: '🖼' },
] as const

function handleToolClick(toolId: (typeof tools)[number]['id']) {
  if (toolId === 'image') {
    triggerImageUpload()
  } else {
    store.addObject(toolId)
  }
}

function triggerImageUpload() {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = 'image/*'
  input.onchange = (e) => {
    const file = (e.target as HTMLInputElement).files?.[0]
    if (file) {
      store.addImageFromFile(file)
    }
  }
  input.click()
}

function triggerLoadJSON() {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = '.json,application/json'
  input.onchange = (e) => {
    const file = (e.target as HTMLInputElement).files?.[0]
    if (file) {
      store.loadFromFile(file)
    }
  }
  input.click()
}
</script>

<template>
  <div class="flex flex-col gap-2 p-3 bg-white border-r border-slate-200">
    <h3 class="text-sm font-semibold text-slate-700 mb-1">도구</h3>
    <button
      v-for="tool in tools"
      :key="tool.id"
      type="button"
      class="flex items-center gap-2 px-3 py-2 text-sm rounded-lg border border-slate-200 hover:bg-slate-50 hover:border-indigo-300 transition-colors"
      @click="handleToolClick(tool.id)"
    >
      <span class="text-lg">{{ tool.icon }}</span>
      <span>{{ tool.label }}</span>
    </button>

    <h3 class="text-sm font-semibold text-slate-700 mt-4 mb-1">파일</h3>
    <button
      type="button"
      class="flex items-center gap-2 px-3 py-2 text-sm rounded-lg border border-slate-200 hover:bg-slate-50 hover:border-indigo-300 transition-colors"
      @click="store.saveToJSON"
    >
      저장
    </button>
    <button
      type="button"
      class="flex items-center gap-2 px-3 py-2 text-sm rounded-lg border border-slate-200 hover:bg-slate-50 hover:border-indigo-300 transition-colors"
      @click="triggerLoadJSON"
    >
      불러오기
    </button>
    <button
      type="button"
      class="flex items-center gap-2 px-3 py-2 text-sm rounded-lg border border-slate-200 hover:bg-slate-50 hover:border-indigo-300 transition-colors"
      @click="$emit('open-export')"
    >
      내보내기
    </button>
    <button
      type="button"
      class="flex items-center gap-2 px-3 py-2 text-sm rounded-lg border border-red-200 hover:bg-red-50 hover:border-red-300 transition-colors text-red-700"
      @click="store.clearCanvas"
    >
      초기화
    </button>
  </div>
</template>
