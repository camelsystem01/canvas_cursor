<script setup lang="ts">
/**
 * Workspace/Show.vue — 워크스페이스 설정
 *
 * Stage 4 · Mission 4-1
 * 회사 정보 수정, 팀원 초대
 */
import { Head, Link, useForm } from '@inertiajs/vue3'
import AppLayout from '../../Layouts/AppLayout.vue'

interface Member {
  id: number
  user_id: number
  name: string
  email: string
  role: string
}

interface Invitation {
  id: number
  email: string
  role: string
  expires_at: string
}

interface Workspace {
  id: number
  name: string
  business_number: string | null
  industry: string | null
}

const props = defineProps<{
  workspace: Workspace
  members: Member[]
  invitations: Invitation[]
  canInvite: boolean
}>()

const editForm = useForm({
  name: props.workspace.name,
  business_number: props.workspace.business_number ?? '',
  industry: props.workspace.industry ?? '',
})

const inviteForm = useForm({
  email: '',
  role: 'editor',
})

function submitEdit() {
  editForm.patch(`/workspaces/${props.workspace.id}`)
}

function submitInvite() {
  inviteForm.post(`/workspaces/${props.workspace.id}/invite`, {
    onSuccess: () => {
      inviteForm.reset()
    },
  })
}

const ROLE_LABELS: Record<string, string> = {
  owner: '소유자',
  admin: '관리자',
  editor: '편집자',
  viewer: '조회자',
}
</script>

<template>
  <AppLayout>
    <Head :title="`${workspace.name} - 워크스페이스 설정`" />
    <div>
      <div class="mb-6">
        <Link href="/workspaces" class="text-sm text-slate-600 hover:text-indigo-600">← 워크스페이스 목록</Link>
      </div>

      <h1 class="text-2xl font-bold text-slate-800 mb-6">{{ workspace.name }}</h1>

      <!-- 기본 정보 수정 -->
      <section class="mb-8">
        <h2 class="text-lg font-semibold text-slate-800 mb-4">기본 정보</h2>
        <form @submit.prevent="submitEdit" class="max-w-md space-y-4">
          <div>
            <label for="edit-name" class="block text-sm font-medium text-slate-700 mb-1">회사명</label>
            <input
              id="edit-name"
              v-model="editForm.name"
              type="text"
              required
              class="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
            />
            <p v-if="editForm.errors.name" class="mt-1 text-sm text-red-600">{{ editForm.errors.name }}</p>
          </div>
          <div>
            <label for="edit-business_number" class="block text-sm font-medium text-slate-700 mb-1">사업자번호</label>
            <input
              id="edit-business_number"
              v-model="editForm.business_number"
              type="text"
              class="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label for="edit-industry" class="block text-sm font-medium text-slate-700 mb-1">업종</label>
            <input
              id="edit-industry"
              v-model="editForm.industry"
              type="text"
              class="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <button
            type="submit"
            class="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50"
            :disabled="editForm.processing"
          >
            저장
          </button>
        </form>
      </section>

      <!-- 멤버 목록 -->
      <section class="mb-8">
        <h2 class="text-lg font-semibold text-slate-800 mb-4">멤버</h2>
        <div class="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <table class="w-full text-sm">
            <thead class="bg-slate-50">
              <tr>
                <th class="px-4 py-3 text-left font-medium text-slate-700">이름</th>
                <th class="px-4 py-3 text-left font-medium text-slate-700">이메일</th>
                <th class="px-4 py-3 text-left font-medium text-slate-700">역할</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="m in members" :key="m.id" class="border-t border-slate-200">
                <td class="px-4 py-3">{{ m.name }}</td>
                <td class="px-4 py-3 text-slate-600">{{ m.email }}</td>
                <td class="px-4 py-3">{{ ROLE_LABELS[m.role] ?? m.role }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- 팀원 초대 -->
      <section>
        <h2 class="text-lg font-semibold text-slate-800 mb-4">팀원 초대</h2>
        <form @submit.prevent="submitInvite" class="max-w-md space-y-4">
          <div>
            <label for="invite-email" class="block text-sm font-medium text-slate-700 mb-1">이메일</label>
            <input
              id="invite-email"
              v-model="inviteForm.email"
              type="email"
              required
              class="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              placeholder="초대할 팀원 이메일"
            />
            <p v-if="inviteForm.errors.email" class="mt-1 text-sm text-red-600">{{ inviteForm.errors.email }}</p>
          </div>
          <div>
            <label for="invite-role" class="block text-sm font-medium text-slate-700 mb-1">역할</label>
            <select
              id="invite-role"
              v-model="inviteForm.role"
              class="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
            >
              <option value="admin">관리자</option>
              <option value="editor">편집자</option>
              <option value="viewer">조회자</option>
            </select>
          </div>
          <button
            type="submit"
            class="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50"
            :disabled="inviteForm.processing"
          >
            초대 보내기
          </button>
        </form>

        <div v-if="invitations.length > 0" class="mt-4">
          <h3 class="text-sm font-medium text-slate-700 mb-2">대기 중인 초대</h3>
          <ul class="space-y-1 text-sm text-slate-600">
            <li v-for="inv in invitations" :key="inv.id">
              {{ inv.email }} ({{ ROLE_LABELS[inv.role] ?? inv.role }}) — {{ new Date(inv.expires_at).toLocaleDateString('ko-KR') }}까지
            </li>
          </ul>
        </div>
      </section>
    </div>
  </AppLayout>
</template>
