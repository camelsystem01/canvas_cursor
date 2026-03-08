<script setup lang="ts">
/**
 * GuestLayout.vue — 비로그인 전용 레이아웃 (로그인/회원가입)
 *
 * Stage 3 · Mission 3-2
 */
import { Link } from '@inertiajs/vue3'
</script>

<template>
  <div class="min-h-screen flex flex-col items-center justify-center bg-slate-100 py-12 px-4">
    <Link href="/" class="text-xl font-semibold text-slate-800 hover:text-indigo-600 mb-8">
      캔버스 디자인 빌더
    </Link>
    <div class="w-full max-w-md">
      <slot />
    </div>
  </div>
</template>
