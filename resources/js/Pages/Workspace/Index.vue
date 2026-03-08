<script setup lang="ts">
/**
 * Workspace/Index.vue — 워크스페이스 목록
 *
 * Stage 4 · Mission 4-1
 */
import { Head, Link, router, useForm } from '@inertiajs/vue3'
import { ref } from 'vue'
import AppLayout from '../../Layouts/AppLayout.vue'

interface Workspace {
  id: number
  name: string
  role: string
}

defineProps<{
  workspaces: Workspace[]
}>()

const showNewModal = ref(false)
const form = useForm({
  name: '',
  business_number: '',
  industry: '',
})

function submitNew() {
  form.post('/workspaces', {
    onSuccess: () => {
      showNewModal.value = false
      form.reset()
    },
  })
}

function switchWorkspace(workspaceId: number) {
  router.post('/workspaces/switch', { workspace_id: workspaceId })
}
</script>

<template>
  <AppLayout>
    <Head title="워크스페이스 - 캔버스 디자인 빌더" />
    <div>
      <div class="flex items-center justify-between mb-6">
        <div>
          <h1 class="text-2xl font-bold text-slate-800">워크스페이스</h1>
          <p class="mt-1 text-slate-600">워크스페이스를 관리하고 전환하세요.</p>
        </div>
        <button
          type="button"
          class="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium"
          @click="showNewModal = true"
        >
          새 워크스페이스
        </button>
      </div>

      <div class="grid gap-4">
        <Link
          v-for="w in workspaces"
          :key="w.id"
          :href="`/workspaces/${w.id}`"
          class="block p-4 bg-white rounded-xl border border-slate-200 hover:border-indigo-300 hover:shadow-md transition-all"
        >
          <div class="flex items-center justify-between">
            <div>
              <h3 class="font-semibold text-slate-800">{{ w.name }}</h3>
              <span class="text-xs text-slate-500">{{ w.role }}</span>
            </div>
            <span class="text-sm text-indigo-600">설정 →</span>
          </div>
        </Link>
      </div>
    </div>

    <Teleport to="body">
      <div
        v-if="showNewModal"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
        @click.self="showNewModal = false"
      >
        <div class="bg-white rounded-xl shadow-xl w-full max-w-md p-6 mx-4">
          <h2 class="text-lg font-semibold text-slate-800 mb-4">새 워크스페이스</h2>
          <form @submit.prevent="submitNew" class="space-y-4">
            <div>
              <label for="name" class="block text-sm font-medium text-slate-700 mb-1">회사명</label>
              <input
                id="name"
                v-model="form.name"
                type="text"
                required
                class="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                placeholder="회사 또는 팀 이름"
              />
              <p v-if="form.errors.name" class="mt-1 text-sm text-red-600">{{ form.errors.name }}</p>
            </div>
            <div>
              <label for="business_number" class="block text-sm font-medium text-slate-700 mb-1">사업자번호 (선택)</label>
              <input
                id="business_number"
                v-model="form.business_number"
                type="text"
                class="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                placeholder="000-00-00000"
              />
            </div>
            <div>
              <label for="industry" class="block text-sm font-medium text-slate-700 mb-1">업종 (선택)</label>
              <input
                id="industry"
                v-model="form.industry"
                type="text"
                class="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                placeholder="예: IT, 요식업, 교육"
              />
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
