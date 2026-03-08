<script setup lang="ts">
/**
 * ShortcutHelp.vue — 단축키 도움말 팝업
 *
 * Stage 2 · Mission 2-4
 * 담당: Ctrl+/ 또는 ? 키로 표시
 */
defineProps<{
  visible: boolean
}>()

defineEmits<{
  close: []
}>()

const shortcuts = [
  { keys: 'Ctrl+Z', desc: '실행 취소' },
  { keys: 'Ctrl+Shift+Z', desc: '다시 실행' },
  { keys: 'Ctrl+C', desc: '복사' },
  { keys: 'Ctrl+V', desc: '붙여넣기' },
  { keys: 'Ctrl+D', desc: '복제' },
  { keys: 'Ctrl+A', desc: '전체 선택' },
  { keys: 'Ctrl+G', desc: '그룹' },
  { keys: 'Ctrl+Shift+G', desc: '그룹 해제' },
  { keys: 'Ctrl+]', desc: '한 칸 앞으로' },
  { keys: 'Ctrl+[', desc: '한 칸 뒤로' },
  { keys: 'Delete', desc: '삭제' },
  { keys: '방향키', desc: '1px 이동' },
  { keys: 'Shift+방향키', desc: '10px 이동' },
  { keys: 'Space+드래그', desc: '패닝' },
  { keys: '마우스 휠', desc: '줌' },
]
</script>

<template>
  <Teleport to="body">
    <div
      v-if="visible"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/30"
      @click.self="$emit('close')"
    >
      <div
        class="bg-white rounded-lg shadow-xl border border-slate-200 p-6 max-w-md w-full mx-4"
        @click.stop
      >
        <div class="flex justify-between items-center mb-4">
          <h3 class="text-lg font-semibold text-slate-800">단축키</h3>
          <button
            type="button"
            class="p-1 rounded hover:bg-slate-100 text-slate-500"
            @click="$emit('close')"
          >
            ✕
          </button>
        </div>
        <div class="space-y-2 text-sm">
          <div
            v-for="(s, i) in shortcuts"
            :key="i"
            class="flex justify-between gap-4 py-1"
          >
            <kbd class="px-2 py-0.5 bg-slate-100 rounded text-slate-700 font-mono text-xs">
              {{ s.keys }}
            </kbd>
            <span class="text-slate-600">{{ s.desc }}</span>
          </div>
        </div>
        <p class="mt-4 text-xs text-slate-500">
          Ctrl+/ 또는 ? 키로 이 창을 열 수 있습니다.
        </p>
      </div>
    </div>
  </Teleport>
</template>
