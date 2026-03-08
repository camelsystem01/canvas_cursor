<script setup lang="ts">
/**
 * AppLayout.vue — 공통 레이아웃 (헤더 + 네비게이션)
 *
 * Stage 3 · Mission 3-1, 3-2
 * Stage 4 · Mission 4-1: 워크스페이스 전환
 */
import { Link, usePage, router } from '@inertiajs/vue3'
import { computed, ref } from 'vue'

const page = usePage()
const url = computed(() => page.url)
const authUser = computed(() => page.props.auth?.user)
const workspaces = computed(() => (page.props.workspaces as { id: number; name: string; role: string }[]) ?? [])
const currentWorkspace = computed(() => page.props.currentWorkspace as { id: number; name: string } | null)
const wsDropdownOpen = ref(false)

function switchWorkspace(workspaceId: number) {
  wsDropdownOpen.value = false
  router.post('/workspaces/switch', { workspace_id: workspaceId })
}

function logout() {
  router.post('/logout')
}
</script>

<template>
  <div class="min-h-screen bg-slate-50">
    <header class="h-12 bg-white border-b border-slate-200 flex items-center px-4 gap-6">
      <Link href="/" class="text-lg font-semibold text-slate-800 hover:text-indigo-600">
        캔버스 디자인 빌더
      </Link>
      <nav class="flex gap-4 flex-1">
        <Link
          href="/"
          class="text-sm text-slate-600 hover:text-indigo-600"
          :class="{ 'font-medium text-indigo-600': url === '/' }"
        >
          대시보드
        </Link>
        <Link
          href="/"
          class="text-sm text-slate-600 hover:text-indigo-600"
          :class="{ 'font-medium text-indigo-600': url.startsWith('/editor') }"
        >
          에디터
        </Link>
        <Link
          href="/workspaces"
          class="text-sm text-slate-600 hover:text-indigo-600"
          :class="{ 'font-medium text-indigo-600': url.startsWith('/workspaces') }"
        >
          워크스페이스
        </Link>
        <Link
          href="/settings"
          class="text-sm text-slate-600 hover:text-indigo-600"
          :class="{ 'font-medium text-indigo-600': url.startsWith('/settings') }"
        >
          설정
        </Link>
      </nav>
      <div v-if="authUser" class="flex items-center gap-3">
        <!-- 워크스페이스 전환 -->
        <div v-if="workspaces.length > 0" class="relative">
          <button
            type="button"
            class="flex items-center gap-1 px-3 py-1.5 text-sm rounded-lg border border-slate-200 hover:bg-slate-50"
            @click="wsDropdownOpen = !wsDropdownOpen"
          >
            <span class="font-medium text-slate-700">{{ currentWorkspace?.name ?? '워크스페이스' }}</span>
            <span class="text-slate-400">▼</span>
          </button>
          <div
            v-show="wsDropdownOpen"
            class="absolute right-0 mt-1 w-56 py-1 bg-white rounded-lg border border-slate-200 shadow-lg z-50"
          >
            <Link
              v-for="w in workspaces"
              :key="w.id"
              href="/workspaces"
              class="block px-4 py-2 text-sm hover:bg-slate-50"
              :class="currentWorkspace?.id === w.id ? 'bg-indigo-50 text-indigo-700 font-medium' : 'text-slate-700'"
              @click.prevent="switchWorkspace(w.id)"
            >
              {{ w.name }}
              <span class="text-xs text-slate-500">({{ w.role }})</span>
            </Link>
            <Link
              href="/workspaces"
              class="block px-4 py-2 text-sm text-indigo-600 hover:bg-indigo-50 border-t border-slate-100"
            >
              워크스페이스 관리 →
            </Link>
          </div>
        </div>
        <span class="text-sm text-slate-600">{{ authUser.name }}</span>
        <button
          type="button"
          class="text-sm text-slate-600 hover:text-indigo-600"
          @click="logout"
        >
          로그아웃
        </button>
      </div>
    </header>
    <main class="p-6">
      <slot />
    </main>
  </div>
</template>
