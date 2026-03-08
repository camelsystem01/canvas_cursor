<script setup lang="ts">
/**
 * Dashboard.vue — 대시보드 페이지
 *
 * Stage 3 · Mission 3-1, 3-3
 * 프로젝트 목록, 새 프로젝트 생성
 */
import { Head, Link, router, useForm } from '@inertiajs/vue3'
import { ref } from 'vue'
import AppLayout from '../Layouts/AppLayout.vue'

interface Project {
  id: number
  title: string
  canvas_width: number
  canvas_height: number
  thumbnail: string | null
  updated_at: string
}

defineProps<{
  projects: Project[]
}>()

const showNewModal = ref(false)
const form = useForm({
  title: '',
  width: 800,
  height: 600,
})

const PRESETS = [
  { name: '인스타그램', width: 1080, height: 1080 },
  { name: '유튜브', width: 1280, height: 720 },
  { name: 'A4', width: 595, height: 842 },
  { name: '명함', width: 360, height: 216 },
  { name: '배너', width: 728, height: 90 },
]

function applyPreset(p: { width: number; height: number }) {
  form.width = p.width
  form.height = p.height
}

function submitNew() {
  form.post('/projects', {
    onSuccess: () => {
      showNewModal.value = false
      form.reset()
    },
  })
}

function deleteProject(e: Event, projectId: number) {
  e.preventDefault()
  if (!confirm('이 프로젝트를 삭제하시겠습니까?')) return
  router.delete(`/projects/${projectId}`)
}

function cloneProject(e: Event, projectId: number) {
  e.preventDefault()
  router.post(`/projects/${projectId}/clone`)
}
</script>

<template>
  <AppLayout>
    <Head title="대시보드 - 캔버스 디자인 빌더" />
    <div>
      <div class="flex items-center justify-between mb-6">
        <div>
          <h1 class="text-2xl font-bold text-slate-800">대시보드</h1>
          <p class="mt-1 text-slate-600">내 프로젝트를 관리하세요.</p>
        </div>
        <button
          type="button"
          class="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium"
          @click="showNewModal = true"
        >
          새 프로젝트
        </button>
      </div>

      <!-- 프로젝트 그리드 -->
      <div v-if="projects.length > 0" class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        <Link
          v-for="p in projects"
          :key="p.id"
          :href="`/editor/${p.id}`"
          class="group block bg-white rounded-xl border border-slate-200 overflow-hidden hover:border-indigo-300 hover:shadow-md transition-all"
        >
          <div class="aspect-square bg-slate-100 flex items-center justify-center text-slate-400 text-sm">
            <template v-if="p.thumbnail">
              <img :src="p.thumbnail" :alt="p.title" class="w-full h-full object-cover" />
            </template>
            <template v-else>
              {{ p.canvas_width }}×{{ p.canvas_height }}
            </template>
          </div>
          <div class="p-3">
            <h3 class="font-medium text-slate-800 truncate group-hover:text-indigo-600">{{ p.title }}</h3>
            <p class="text-xs text-slate-500 mt-0.5">{{ p.canvas_width }}×{{ p.canvas_height }}</p>
            <div class="mt-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                type="button"
                class="text-xs px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-600"
                @click.prevent="cloneProject($event, p.id)"
              >
                복제
              </button>
              <button
                type="button"
                class="text-xs px-2 py-1 rounded bg-red-50 hover:bg-red-100 text-red-600"
                @click.prevent="deleteProject($event, p.id)"
              >
                삭제
              </button>
            </div>
          </div>
        </Link>
      </div>

      <!-- 빈 상태 -->
      <div
        v-else
        class="flex flex-col items-center justify-center py-16 bg-white rounded-xl border border-slate-200 border-dashed"
      >
        <p class="text-slate-500 mb-4">아직 프로젝트가 없습니다.</p>
        <button
          type="button"
          class="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
          @click="showNewModal = true"
        >
          새 프로젝트 만들기
        </button>
      </div>
    </div>

    <!-- 새 프로젝트 모달 -->
    <Teleport to="body">
      <div
        v-if="showNewModal"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
        @click.self="showNewModal = false"
      >
        <div class="bg-white rounded-xl shadow-xl w-full max-w-md p-6 mx-4">
          <h2 class="text-lg font-semibold text-slate-800 mb-4">새 프로젝트</h2>
          <form @submit.prevent="submitNew" class="space-y-4">
            <div>
              <label for="title" class="block text-sm font-medium text-slate-700 mb-1">제목</label>
              <input
                id="title"
                v-model="form.title"
                type="text"
                required
                class="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                :class="{ 'border-red-500': form.errors.title }"
                placeholder="프로젝트 제목"
              />
              <p v-if="form.errors.title" class="mt-1 text-sm text-red-600">{{ form.errors.title }}</p>
            </div>
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-2">캔버스 크기</label>
              <div class="flex flex-wrap gap-2 mb-2">
                <button
                  v-for="preset in PRESETS"
                  :key="preset.name"
                  type="button"
                  class="px-3 py-1.5 text-sm rounded-lg border border-slate-200 hover:bg-slate-50"
                  @click="applyPreset(preset)"
                >
                  {{ preset.name }}
                </button>
              </div>
              <div class="flex gap-2">
                <input
                  v-model.number="form.width"
                  type="number"
                  min="100"
                  max="4000"
                  class="w-24 px-2 py-2 border border-slate-300 rounded-lg"
                />
                <span class="self-center text-slate-500">×</span>
                <input
                  v-model.number="form.height"
                  type="number"
                  min="100"
                  max="4000"
                  class="w-24 px-2 py-2 border border-slate-300 rounded-lg"
                />
              </div>
            </div>
            <div class="flex gap-2 pt-4">
              <button
                type="button"
                class="flex-1 py-2 px-4 border border-slate-300 rounded-lg hover:bg-slate-50"
                @click="showNewModal = false"
              >
                취소
              </button>
              <button
                type="submit"
                class="flex-1 py-2 px-4 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50"
                :disabled="form.processing"
              >
                만들기
              </button>
            </div>
          </form>
        </div>
      </div>
    </Teleport>
  </AppLayout>
</template>
