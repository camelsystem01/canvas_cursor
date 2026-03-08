<script setup lang="ts">
/**
 * ExportModal.vue — 내보내기 모달
 *
 * Stage 3 · Mission 3-5
 * 포맷(PNG/JPEG/SVG/PDF), DPI(72/150/300), 품질 선택
 */
import { ref, computed } from 'vue'
import { useCanvasStore } from '../stores/canvasStore'

const props = defineProps<{
  visible: boolean
  projectId: number | null
}>()

const emit = defineEmits<{ close: [] }>()

const store = useCanvasStore()
const format = ref<'png' | 'jpeg' | 'svg' | 'pdf'>('png')
const dpi = ref(72)
const quality = ref(0.9)
const exporting = ref(false)

const dpiOptions = [72, 150, 300]
const showDpi = computed(() => ['png', 'jpeg', 'pdf'].includes(format.value))
const showQuality = computed(() => format.value === 'jpeg')

function getCsrfToken(): string {
  const meta = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content')
  if (meta) return meta
  const match = document.cookie.match(/XSRF-TOKEN=([^;]+)/)
  return match ? decodeURIComponent(match[1]) : ''
}

async function recordExportHistory() {
  if (!props.projectId) return
  try {
    await fetch(`/projects/${props.projectId}/exports`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'X-XSRF-TOKEN': getCsrfToken(),
        'X-Requested-With': 'XMLHttpRequest',
      },
      credentials: 'include',
      body: JSON.stringify({
        format: format.value,
        dpi: showDpi.value ? dpi.value : null,
        quality: showQuality.value ? quality.value : null,
      }),
    })
  } catch {
    // 히스토리 기록 실패해도 내보내기는 완료됨
  }
}

async function doExport() {
  const c = store.canvas
  if (!c) return
  exporting.value = true
  try {
    const mult = store.dpiToMultiplier(dpi.value)
    switch (format.value) {
      case 'png':
        store.exportPNG(mult)
        break
      case 'jpeg':
        store.exportJPEG(mult, quality.value)
        break
      case 'svg':
        store.exportSVG()
        break
      case 'pdf':
        await store.exportPDF(mult)
        break
    }
    await recordExportHistory()
    emit('close')
  } finally {
    exporting.value = false
  }
}

function close() {
  if (!exporting.value) emit('close')
}
</script>

<template>
  <Teleport to="body">
    <div
      v-show="visible"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
      @click.self="close"
    >
      <div
        class="w-full max-w-md rounded-lg bg-white p-6 shadow-xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby="export-modal-title"
      >
        <h2 id="export-modal-title" class="text-lg font-semibold text-slate-800 mb-4">
          내보내기
        </h2>

        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-2">포맷</label>
            <div class="flex gap-2">
              <button
                v-for="f in ['png', 'jpeg', 'svg', 'pdf'] as const"
                :key="f"
                type="button"
                class="flex-1 px-3 py-2 text-sm rounded border transition-colors"
                :class="format === f
                  ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                  : 'border-slate-200 hover:bg-slate-50'"
                @click="format = f"
              >
                {{ f.toUpperCase() }}
              </button>
            </div>
          </div>

          <div v-if="showDpi">
            <label class="block text-sm font-medium text-slate-700 mb-2">해상도 (DPI)</label>
            <div class="flex gap-2">
              <button
                v-for="d in dpiOptions"
                :key="d"
                type="button"
                class="flex-1 px-3 py-2 text-sm rounded border transition-colors"
                :class="dpi === d
                  ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                  : 'border-slate-200 hover:bg-slate-50'"
                @click="dpi = d"
              >
                {{ d }}
              </button>
            </div>
          </div>

          <div v-if="showQuality">
            <label class="block text-sm font-medium text-slate-700 mb-2">
              품질 ({{ Math.round(quality * 100) }}%)
            </label>
            <input
              v-model.number="quality"
              type="range"
              min="0.5"
              max="1"
              step="0.05"
              class="w-full h-2 rounded-lg appearance-none cursor-pointer bg-slate-200"
            />
          </div>
        </div>

        <div class="mt-6 flex justify-end gap-2">
          <button
            type="button"
            class="px-4 py-2 text-sm rounded border border-slate-200 hover:bg-slate-50"
            :disabled="exporting"
            @click="close"
          >
            취소
          </button>
          <button
            type="button"
            class="px-4 py-2 text-sm rounded bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-60"
            :disabled="exporting"
            @click="doExport"
          >
            {{ exporting ? '내보내는 중...' : '내보내기' }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>
