<script setup lang="ts">
/**
 * ContextMenu.vue — 우클릭 컨텍스트 메뉴
 *
 * Stage 2 · Mission 2-4
 * 담당: 복사/붙여넣기/복제, 레이어 순서, 그룹, 잠금, 삭제
 */
import { onMounted, onUnmounted } from 'vue'
import { useCanvasStore } from '../stores/canvasStore'

const props = defineProps<{
  visible: boolean
  x: number
  y: number
}>()

const emit = defineEmits<{
  close: []
}>()

const store = useCanvasStore()

function close() {
  emit('close')
}

function handleClickOutside(e: MouseEvent) {
  if (!props.visible) return
  const target = e.target as HTMLElement
  if (!target.closest('[data-context-menu]')) {
    close()
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<template>
  <Teleport to="body">
    <div
      v-if="visible"
      data-context-menu
      class="fixed z-50 min-w-[180px] py-1 bg-white rounded-lg shadow-lg border border-slate-200 text-sm"
      :style="{ left: `${x}px`, top: `${y}px` }"
    >
      <button
        type="button"
        class="w-full px-3 py-2 text-left hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed"
        :disabled="!store.hasSelection"
        @click="store.copySelected(); close()"
      >
        복사
      </button>
      <button
        type="button"
        class="w-full px-3 py-2 text-left hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed"
        :disabled="!store.hasClipboard"
        @click="store.pasteClipboard(); close()"
      >
        붙여넣기
      </button>
      <button
        type="button"
        class="w-full px-3 py-2 text-left hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed"
        :disabled="!store.hasSelection"
        @click="store.duplicateSelected(); close()"
      >
        복제
      </button>
      <div class="my-1 border-t border-slate-200" />
      <button
        type="button"
        class="w-full px-3 py-2 text-left hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed"
        :disabled="!store.hasSelection"
        @click="store.bringToFront(); close()"
      >
        맨 앞으로
      </button>
      <button
        type="button"
        class="w-full px-3 py-2 text-left hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed"
        :disabled="!store.hasSelection"
        @click="store.sendToBack(); close()"
      >
        맨 뒤로
      </button>
      <button
        type="button"
        class="w-full px-3 py-2 text-left hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed"
        :disabled="!store.hasSelection"
        @click="store.bringForward(); close()"
      >
        한 칸 앞으로
      </button>
      <button
        type="button"
        class="w-full px-3 py-2 text-left hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed"
        :disabled="!store.hasSelection"
        @click="store.sendBackward(); close()"
      >
        한 칸 뒤로
      </button>
      <div class="my-1 border-t border-slate-200" />
      <button
        type="button"
        class="w-full px-3 py-2 text-left hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed"
        :disabled="!store.canGroup"
        @click="store.groupSelected(); close()"
      >
        그룹
      </button>
      <button
        type="button"
        class="w-full px-3 py-2 text-left hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed"
        :disabled="!store.canUngroup"
        @click="store.ungroupSelected(); close()"
      >
        그룹 해제
      </button>
      <div class="my-1 border-t border-slate-200" />
      <button
        type="button"
        class="w-full px-3 py-2 text-left hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed"
        :disabled="!store.hasSelection"
        @click="store.lockSelected(); close()"
      >
        잠금
      </button>
      <button
        type="button"
        class="w-full px-3 py-2 text-left hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed"
        :disabled="!store.hasSelection"
        @click="store.unlockSelected(); close()"
      >
        잠금 해제
      </button>
      <div class="my-1 border-t border-slate-200" />
      <button
        type="button"
        class="w-full px-3 py-2 text-left hover:bg-slate-100 text-red-600 disabled:opacity-50 disabled:cursor-not-allowed"
        :disabled="!store.hasSelection"
        @click="store.deleteSelected(); close()"
      >
        삭제
      </button>
    </div>
  </Teleport>
</template>
