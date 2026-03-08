<script setup lang="ts">
/**
 * TemplatePanel.vue — 템플릿 브라우저 + 캔버스 사이즈 프리셋
 *
 * Stage 2 · Mission 2-5
 */
import { ref } from 'vue'
import { TEMPLATES, CANVAS_PRESETS } from '../data/templates'
import type { TemplateDef } from '../data/templates'
import { useCanvasStore } from '../stores/canvasStore'

const store = useCanvasStore()
const customWidth = ref(800)
const customHeight = ref(600)
const showCustomInput = ref(false)

function applyTemplate(t: TemplateDef) {
  if (!confirm(`"${t.name}" 템플릿을 불러오시겠습니까? 현재 작업 내용이 대체됩니다.`)) return
  store.loadTemplate({ width: t.width, height: t.height, data: t.data })
}

function applyPreset(preset: { width: number; height: number; name: string }) {
  if (preset.width === 0) {
    showCustomInput.value = true
    return
  }
  store.setCanvasSize(preset.width, preset.height)
}

function applyCustomSize() {
  const w = Math.max(100, Math.min(4000, customWidth.value))
  const h = Math.max(100, Math.min(4000, customHeight.value))
  customWidth.value = w
  customHeight.value = h
  store.setCanvasSize(w, h)
  showCustomInput.value = false
}
</script>

<template>
  <div class="flex flex-col gap-4 p-3">
    <h3 class="text-sm font-semibold text-slate-700">캔버스 크기</h3>
    <div class="grid grid-cols-2 gap-2">
      <button
        v-for="preset in CANVAS_PRESETS.filter((p) => p.id !== 'custom')"
        :key="preset.id"
        type="button"
        class="px-3 py-2 text-xs rounded-lg border border-slate-200 hover:bg-slate-50 hover:border-indigo-300 transition-colors text-left"
        @click="applyPreset(preset)"
      >
        <div class="font-medium">{{ preset.name }}</div>
        <div class="text-slate-500">{{ preset.width }}×{{ preset.height }}</div>
      </button>
      <button
        type="button"
        class="px-3 py-2 text-xs rounded-lg border border-slate-200 hover:bg-slate-50 hover:border-indigo-300 transition-colors text-left"
        @click="applyPreset({ width: 0, height: 0, name: '커스텀' })"
      >
        <div class="font-medium">커스텀</div>
      </button>
    </div>

    <div v-if="showCustomInput" class="flex flex-col gap-2 p-2 bg-slate-50 rounded-lg">
      <div class="flex gap-2 items-center">
        <input
          v-model.number="customWidth"
          type="number"
          min="100"
          max="4000"
          class="w-20 px-2 py-1 text-sm border border-slate-200 rounded"
          placeholder="너비"
        />
        <span>×</span>
        <input
          v-model.number="customHeight"
          type="number"
          min="100"
          max="4000"
          class="w-20 px-2 py-1 text-sm border border-slate-200 rounded"
          placeholder="높이"
        />
      </div>
      <button
        type="button"
        class="px-2 py-1 text-sm rounded bg-indigo-600 text-white hover:bg-indigo-700"
        @click="applyCustomSize"
      >
        적용
      </button>
    </div>

    <h3 class="text-sm font-semibold text-slate-700 mt-2">템플릿</h3>
    <div class="grid grid-cols-2 gap-2">
      <button
        v-for="t in TEMPLATES"
        :key="t.id"
        type="button"
        class="flex flex-col items-center gap-1 p-2 rounded-lg border border-slate-200 hover:bg-slate-50 hover:border-indigo-300 transition-colors text-left"
        @click="applyTemplate(t)"
      >
        <div
          class="w-full aspect-square max-h-20 rounded bg-slate-100 flex items-center justify-center text-slate-400 text-xs overflow-hidden"
        >
          {{ t.width }}×{{ t.height }}
        </div>
        <span class="text-xs font-medium truncate w-full">{{ t.name }}</span>
      </button>
    </div>
  </div>
</template>
