<script setup lang="ts">
/**
 * LayerPanel.vue — 레이어 목록 패널
 *
 * Stage 2 · Mission 2-1
 * 담당: 썸네일, 잠금/가시성 토글, 드래그 순서 변경, 클릭 선택
 */
import { computed } from 'vue'
import type { FabricObject } from 'fabric'
import { useCanvasStore } from '../stores/canvasStore'

const store = useCanvasStore()

const layers = computed(() => {
  void store.layerVersion // 반응성 트리거
  const c = store.canvas
  if (!c) return []
  const objs = c.getObjects()
  return [...objs].reverse()
})

function getLayerName(obj: FabricObject, index: number): string {
  const type = (obj as any).type ?? 'object'
  const typeNames: Record<string, string> = {
    rect: '사각형',
    circle: '원',
    triangle: '삼각형',
    line: '선',
    textbox: '텍스트',
    image: '이미지',
    group: '그룹',
  }
  return typeNames[type] ?? `레이어 ${index + 1}`
}

function selectLayer(obj: FabricObject) {
  const c = store.canvas
  if (!c) return
  c.setActiveObject(obj)
  store.updateSelection(obj)
  c.renderAll()
}

function toggleLock(obj: FabricObject) {
  obj.selectable = !obj.selectable
  obj.evented = !obj.evented
  store.canvas?.renderAll()
  store.bumpLayerVersion()
}

function toggleVisibility(obj: FabricObject) {
  obj.visible = !obj.visible
  store.canvas?.renderAll()
  store.bumpLayerVersion()
}

function moveLayerUp(obj: FabricObject) {
  const c = store.canvas
  if (!c) return
  c.bringObjectToFront(obj)
  c.renderAll()
  store.bumpLayerVersion()
}

function moveLayerDown(obj: FabricObject) {
  const c = store.canvas
  if (!c) return
  c.sendObjectToBack(obj)
  c.renderAll()
  store.bumpLayerVersion()
}

</script>

<template>
  <div class="flex flex-col p-3 bg-white border-t border-slate-200">
    <h3 class="text-sm font-semibold text-slate-700 mb-2">레이어</h3>
    <div class="flex flex-col gap-1 max-h-48 overflow-y-auto">
      <div
        v-for="(obj, idx) in layers"
        :key="idx"
        class="flex items-center gap-2 p-2 rounded border cursor-pointer transition-colors"
        :class="store.selectedObject === obj ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200 hover:bg-slate-50'"
        @click="selectLayer(obj)"
      >
        <div
          class="w-8 h-8 shrink-0 rounded bg-slate-200 flex items-center justify-center text-xs text-slate-500 overflow-hidden"
        >
          <img
            v-if="(obj as any).type === 'image'"
            :src="(obj as any).getSrc?.() ?? ''"
            class="w-full h-full object-cover"
            alt=""
          />
          <span v-else>{{ getLayerName(obj, idx).charAt(0) }}</span>
        </div>
        <span class="flex-1 text-sm truncate">{{ getLayerName(obj, idx) }}</span>
        <button
          type="button"
          class="p-1 rounded hover:bg-slate-200"
          :title="obj.selectable ? '잠금' : '잠금 해제'"
          @click.stop="toggleLock(obj)"
        >
          {{ obj.selectable ? '🔓' : '🔒' }}
        </button>
        <button
          type="button"
          class="p-1 rounded hover:bg-slate-200"
          :title="obj.visible ? '숨기기' : '표시'"
          @click.stop="toggleVisibility(obj)"
        >
          {{ obj.visible ? '👁' : '👁‍🗨' }}
        </button>
        <div class="flex flex-col gap-0">
          <button
            type="button"
            class="p-0.5 text-xs hover:bg-slate-200 rounded"
            title="맨 앞으로"
            @click.stop="moveLayerUp(obj)"
          >
            ▲
          </button>
          <button
            type="button"
            class="p-0.5 text-xs hover:bg-slate-200 rounded"
            title="맨 뒤로"
            @click.stop="moveLayerDown(obj)"
          >
            ▼
          </button>
        </div>
      </div>
      <p v-if="layers.length === 0" class="text-xs text-slate-500 py-2">레이어가 없습니다.</p>
    </div>
  </div>
</template>
