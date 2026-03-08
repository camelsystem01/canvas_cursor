<script setup lang="ts">
/**
 * StatusBar.vue — 하단 상태바
 *
 * Stage 2 · Mission 2-3
 * 담당: 줌 레벨 표시, 100% 리셋 버튼
 */
import { useCanvasStore } from '../stores/canvasStore'

const store = useCanvasStore()
</script>

<template>
  <div class="flex items-center justify-between gap-4 px-3 py-1.5 bg-white border-t border-slate-200 text-sm text-slate-600">
    <div class="flex items-center gap-2">
      <span>줌</span>
      <span class="font-medium tabular-nums">{{ Math.round((store.zoom ?? 1) * 100) }}%</span>
      <button
        type="button"
        class="px-2 py-0.5 text-xs rounded hover:bg-slate-100"
        @click="store.resetViewport"
      >
        100%
      </button>
    </div>
  </div>
</template>
