<script setup lang="ts">
/**
 * AssetPanel.vue — 내 에셋 패널
 *
 * Stage 3 · Mission 3-4
 * 업로드 이미지 그리드, 클릭 시 캔버스에 추가
 */
import { ref, onMounted } from 'vue'
import { useCanvasStore } from '../stores/canvasStore'

interface AssetItem {
  id: number
  filename: string
  url: string
  thumbnail_url: string
  size: number
}

const store = useCanvasStore()
const assets = ref<AssetItem[]>([])
const loading = ref(true)
const uploading = ref(false)
const error = ref('')

function getCsrfToken(): string {
  const meta = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content')
  if (meta) return meta
  const match = document.cookie.match(/XSRF-TOKEN=([^;]+)/)
  return match ? decodeURIComponent(match[1]) : ''
}

async function fetchAssets() {
  loading.value = true
  error.value = ''
  try {
    const res = await fetch('/assets', {
      headers: { Accept: 'application/json' },
      credentials: 'include',
    })
    const data = await res.json()
    if (res.ok) {
      assets.value = data.assets ?? []
    } else {
      error.value = data.message ?? '에셋 목록을 불러올 수 없습니다.'
    }
  } catch {
    error.value = '에셋 목록을 불러올 수 없습니다.'
  } finally {
    loading.value = false
  }
}

async function onFileSelect(e: Event) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return

  const allowed = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
  if (!allowed.includes(file.type)) {
    error.value = 'jpg, png, gif, webp만 업로드할 수 있습니다.'
    return
  }
  if (file.size > 10 * 1024 * 1024) {
    error.value = '파일 크기는 10MB 이하여야 합니다.'
    return
  }

  uploading.value = true
  error.value = ''
  const formData = new FormData()
  formData.append('file', file)

  try {
    const res = await fetch('/assets', {
      method: 'POST',
      headers: {
        'X-XSRF-TOKEN': getCsrfToken(),
        'X-Requested-With': 'XMLHttpRequest',
        'Accept': 'application/json',
      },
      credentials: 'include',
      body: formData,
    })
    const data = await res.json()
    if (res.ok && data.asset) {
      assets.value = [data.asset, ...assets.value]
    } else {
      error.value = data.error ?? data.message ?? '업로드에 실패했습니다.'
    }
  } catch {
    error.value = '업로드에 실패했습니다.'
  } finally {
    uploading.value = false
    input.value = ''
  }
}

async function deleteAsset(asset: AssetItem, e: Event) {
  e.stopPropagation()
  if (!confirm(`"${asset.filename}"을(를) 삭제하시겠습니까?`)) return

  try {
    const res = await fetch(`/assets/${asset.id}`, {
      method: 'DELETE',
      headers: {
        'X-XSRF-TOKEN': getCsrfToken(),
        'X-Requested-With': 'XMLHttpRequest',
        'Accept': 'application/json',
      },
      credentials: 'include',
    })
    if (res.ok) {
      assets.value = assets.value.filter((a) => a.id !== asset.id)
    } else {
      const data = await res.json()
      error.value = data.message ?? '삭제에 실패했습니다.'
    }
  } catch {
    error.value = '삭제에 실패했습니다.'
  }
}

function addToCanvas(asset: AssetItem) {
  const base = window.location.origin
  const url = asset.url.startsWith('http') ? asset.url : base + asset.url
  store.addImage(url)
}

onMounted(() => {
  fetchAssets()
})
</script>

<template>
  <div class="p-3 flex flex-col h-full">
    <div class="flex items-center justify-between mb-3">
      <h3 class="text-sm font-semibold text-slate-700">내 에셋</h3>
      <label
        class="px-3 py-1.5 text-xs font-medium bg-indigo-600 text-white rounded hover:bg-indigo-700 cursor-pointer transition-colors"
        :class="{ 'opacity-60 pointer-events-none': uploading }"
      >
        {{ uploading ? '업로드 중...' : '업로드' }}
        <input
          type="file"
          accept="image/jpeg,image/png,image/gif,image/webp"
          class="hidden"
          :disabled="uploading"
          @change="onFileSelect"
        />
      </label>
    </div>

    <p v-if="error" class="text-xs text-red-600 mb-2">{{ error }}</p>

    <div v-if="loading" class="flex-1 flex items-center justify-center text-slate-400 text-sm">
      로딩 중...
    </div>

    <div v-else-if="assets.length === 0" class="flex-1 flex flex-col items-center justify-center text-slate-400 text-sm text-center px-2">
      <span class="mb-2">업로드된 이미지가 없습니다.</span>
      <span class="text-xs">위의 업로드 버튼으로 이미지를 추가하세요.</span>
    </div>

    <div v-else class="flex-1 overflow-auto">
      <div class="grid grid-cols-2 gap-2">
        <button
          v-for="asset in assets"
          :key="asset.id"
          type="button"
          class="group relative aspect-square rounded border border-slate-200 bg-slate-50 overflow-hidden hover:border-indigo-400 hover:ring-1 hover:ring-indigo-400 transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500"
          @click="addToCanvas(asset)"
        >
          <img
            :src="asset.thumbnail_url.startsWith('http') ? asset.thumbnail_url : (window.location.origin + asset.thumbnail_url)"
            :alt="asset.filename"
            class="w-full h-full object-cover"
          />
          <span class="absolute inset-x-0 bottom-0 bg-black/60 text-white text-[10px] px-1 py-0.5 truncate">
            {{ asset.filename }}
          </span>
          <button
            type="button"
            class="absolute top-1 right-1 w-5 h-5 rounded bg-red-500/90 text-white text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 hover:bg-red-600 transition-opacity"
            title="삭제"
            @click="deleteAsset(asset, $event)"
          >
            ×
          </button>
        </button>
      </div>
    </div>
  </div>
</template>
