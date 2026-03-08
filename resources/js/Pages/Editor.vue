<script setup lang="ts">
/**
 * Editor.vue — 캔버스 에디터 페이지
 *
 * Stage 3 · Mission 3-1, 3-3
 * 프로젝트 로드, 30초 자동 저장, Ctrl+S 수동 저장
 */
import { Head, Link } from '@inertiajs/vue3'
import { ref, onBeforeMount, onMounted, onUnmounted } from 'vue'
import EditorLayout from '../components/EditorLayout.vue'
import { useCanvasStore } from '../stores/canvasStore'

interface Project {
  id: number
  title: string
  canvas_width: number
  canvas_height: number
}

const props = defineProps<{
  project: Project
  canvasData: Record<string, unknown> | null
}>()

const store = useCanvasStore()
const saveStatus = ref<'idle' | 'saving' | 'saved'>('idle')
let saveTimer: ReturnType<typeof setInterval> | null = null

onBeforeMount(() => {
  store.setProjectContext(
    props.project.id,
    props.project.canvas_width,
    props.project.canvas_height,
    props.canvasData
  )
})

async function save() {
  const data = store.getCanvasJSON()
  if (!data || saveStatus.value === 'saving') return
  saveStatus.value = 'saving'
  try {
    const csrf = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content')
      ?? (document.cookie.match(/XSRF-TOKEN=([^;]+)/)?.[1] ? decodeURIComponent(document.cookie.match(/XSRF-TOKEN=([^;]+)/)![1]) : '')
    const res = await fetch(`/projects/${props.project.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'X-XSRF-TOKEN': csrf,
        'X-Requested-With': 'XMLHttpRequest',
      },
      credentials: 'include',
      body: JSON.stringify({ canvas_data: data }),
    })
    if (res.ok) {
      saveStatus.value = 'saved'
      setTimeout(() => { saveStatus.value = 'idle' }, 2000)
    }
  } catch {
    saveStatus.value = 'idle'
  }
}

onMounted(() => {
  saveTimer = setInterval(save, 30000)
})

onUnmounted(() => {
  if (saveTimer) clearInterval(saveTimer)
  store.clearProjectContext()
})
</script>

<template>
  <Head :title="`${project.title} - 에디터`" />
  <div class="min-h-screen flex flex-col">
    <header class="h-12 bg-white border-b border-slate-200 flex items-center px-4 shrink-0 gap-4">
      <Link href="/" class="text-slate-600 hover:text-indigo-600 text-sm">← 대시보드</Link>
      <h1 class="text-lg font-semibold text-slate-800 flex-1 truncate">{{ project.title }}</h1>
      <span
        class="text-sm"
        :class="{
          'text-slate-400': saveStatus === 'idle',
          'text-amber-600': saveStatus === 'saving',
          'text-green-600': saveStatus === 'saved',
        }"
      >
        {{ saveStatus === 'idle' ? '' : saveStatus === 'saving' ? '저장 중...' : '저장됨' }}
      </span>
    </header>
    <EditorLayout :on-save="save" :project-id="project.id" />
  </div>
</template>
