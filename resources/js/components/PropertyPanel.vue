<script setup lang="ts">
/**
 * PropertyPanel.vue — 우측 속성 패널
 *
 * Stage 1 · Mission 1-3
 * 담당: 객체 선택 시 속성 표시 및 편집, 양방향 동기화
 */
import { computed } from 'vue'
import type { FabricObject } from 'fabric'
import { useCanvasStore } from '../stores/canvasStore'

const store = useCanvasStore()

const selectedObject = computed(() => store.selectedObject)
const props = computed(() => store.selectedProps)

const DEFAULT_PROPS = {
  left: 0, top: 0, width: 0, height: 0, angle: 0, opacity: 1,
  fill: '#000', stroke: '', strokeWidth: 0,
  fontSize: 24, fontFamily: 'Pretendard Variable', fontWeight: 'normal', fontStyle: 'normal', textAlign: 'left',
  charSpacing: 0, lineHeight: 1.16, underline: false, linethrough: false, textBackgroundColor: '',
} as const
const formProps = computed(() => props.value ?? DEFAULT_PROPS)

const isText = computed(() => {
  const obj = selectedObject.value
  return obj && 'text' in obj && typeof (obj as FabricObject & { text?: string }).text === 'string'
})

/** Stage 2 Mission 2-2: 15종 이상 폰트 (한국어 10종 + 영문 5종) */
const FONTS = [
  { value: 'Pretendard Variable', label: 'Pretendard' },
  { value: 'Noto Sans KR', label: 'Noto Sans KR' },
  { value: 'Nanum Gothic', label: '나눔고딕' },
  { value: 'Nanum Myeongjo', label: '나눔명조' },
  { value: 'Jua', label: '주아' },
  { value: 'Gowun Dodum', label: '고운돋움' },
  { value: 'Do Hyeon', label: '도현체' },
  { value: 'Black Han Sans', label: '검은고딕' },
  { value: 'Gaegu', label: '개구' },
  { value: 'Sunflower', label: '해바라기' },
  { value: 'Inter', label: 'Inter' },
  { value: 'Roboto', label: 'Roboto' },
  { value: 'Open Sans', label: 'Open Sans' },
  { value: 'Lato', label: 'Lato' },
  { value: 'Montserrat', label: 'Montserrat' },
]

const FONT_WEIGHTS = [
  { value: '400', label: 'Regular' },
  { value: '500', label: 'Medium' },
  { value: '700', label: 'Bold' },
  { value: '800', label: 'ExtraBold' },
]

const PRESET_COLORS = [
  '#000000', '#ffffff', '#ef4444', '#f97316', '#eab308', '#22c55e',
  '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899', '#78716c',
]

function updateProp(key: keyof import('../stores/canvasStore').SelectedProps, value: string | number | boolean) {
  store.updateObjectProperty(key, value)
}

/** fontWeight 표시용 (normal→400, bold→700 등) */
function displayFontWeight(): string {
  const w = (formProps as { fontWeight?: string | number }).fontWeight
  if (w === 'normal' || w === 400) return '400'
  if (w === 'bold' || w === 700) return '700'
  if (typeof w === 'number') return String(w)
  return String(w ?? '400')
}

function parseNum(val: string | number): number {
  const n = Number(val)
  return Number.isNaN(n) ? 0 : n
}
</script>

<template>
  <div class="flex flex-col gap-3 p-3 bg-white border-l border-slate-200 w-[280px] shrink-0 overflow-y-auto">
    <h3 class="text-sm font-semibold text-slate-700">속성</h3>

    <template v-if="props">
      <!-- 공통 속성 -->
      <div class="space-y-2">
        <label class="block text-xs font-medium text-slate-600">X</label>
        <input
          type="number"
          :value="formProps.left"
          class="w-full px-2 py-1 text-sm border border-slate-200 rounded"
          @input="updateProp('left', parseNum(($event.target as HTMLInputElement).value))"
        />
      </div>
      <div class="space-y-2">
        <label class="block text-xs font-medium text-slate-600">Y</label>
        <input
          type="number"
          :value="formProps.top"
          class="w-full px-2 py-1 text-sm border border-slate-200 rounded"
          @input="updateProp('top', parseNum(($event.target as HTMLInputElement).value))"
        />
      </div>
      <div class="space-y-2">
        <label class="block text-xs font-medium text-slate-600">너비</label>
        <input
          type="number"
          :value="formProps.width"
          class="w-full px-2 py-1 text-sm border border-slate-200 rounded"
          @input="updateProp('width', parseNum(($event.target as HTMLInputElement).value))"
        />
      </div>
      <div class="space-y-2">
        <label class="block text-xs font-medium text-slate-600">높이</label>
        <input
          type="number"
          :value="formProps.height"
          class="w-full px-2 py-1 text-sm border border-slate-200 rounded"
          @input="updateProp('height', parseNum(($event.target as HTMLInputElement).value))"
        />
      </div>
      <div class="space-y-2">
        <label class="block text-xs font-medium text-slate-600">회전</label>
        <input
          type="number"
          :value="Math.round((formProps.angle ?? 0))"
          class="w-full px-2 py-1 text-sm border border-slate-200 rounded"
          @input="updateProp('angle', parseNum(($event.target as HTMLInputElement).value))"
        />
      </div>
      <div class="space-y-2">
        <label class="block text-xs font-medium text-slate-600">투명도</label>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          :value="formProps.opacity ?? 1"
          class="w-full"
          @input="updateProp('opacity', parseFloat(($event.target as HTMLInputElement).value))"
        />
        <span class="text-xs text-slate-500">{{ Math.round((formProps.opacity ?? 1) * 100) }}%</span>
      </div>

      <!-- 도형: 채우기, 테두리 (이미지/선 제외) -->
      <template v-if="!isText && formProps.fill !== undefined">
        <div class="space-y-2">
          <label class="block text-xs font-medium text-slate-600">채우기 색상</label>
          <div class="flex gap-1 flex-wrap">
            <input
              type="color"
              :value="typeof formProps.fill === 'string' && formProps.fill.startsWith('#') ? formProps.fill : '#4F46E5'"
              class="w-8 h-8 rounded border border-slate-200 cursor-pointer"
              @input="updateProp('fill', ($event.target as HTMLInputElement).value)"
            />
            <button
              v-for="c in PRESET_COLORS"
              :key="c"
              type="button"
              class="w-6 h-6 rounded border border-slate-200 hover:ring-2 hover:ring-indigo-300"
              :style="{ backgroundColor: c }"
              @click="updateProp('fill', c)"
            />
          </div>
        </div>
        <div class="space-y-2">
          <label class="block text-xs font-medium text-slate-600">테두리 색상</label>
          <input
            type="color"
            :value="typeof formProps.stroke === 'string' && formProps.stroke.startsWith('#') ? formProps.stroke : '#3730A3'"
            class="w-8 h-8 rounded border border-slate-200 cursor-pointer"
            @input="updateProp('stroke', ($event.target as HTMLInputElement).value)"
          />
        </div>
        <div class="space-y-2">
          <label class="block text-xs font-medium text-slate-600">테두리 굵기</label>
          <input
            type="number"
            min="0"
            :value="formProps.strokeWidth ?? 0"
            class="w-full px-2 py-1 text-sm border border-slate-200 rounded"
            @input="updateProp('strokeWidth', parseNum(($event.target as HTMLInputElement).value))"
          />
        </div>
      </template>

      <!-- 텍스트 전용 -->
      <template v-if="isText">
        <div class="space-y-2">
          <label class="block text-xs font-medium text-slate-600">폰트</label>
          <select
            :value="formProps.fontFamily ?? 'Pretendard Variable'"
            class="w-full px-2 py-1 text-sm border border-slate-200 rounded"
            @change="updateProp('fontFamily', ($event.target as HTMLSelectElement).value)"
          >
            <option
              v-for="f in FONTS"
              :key="f.value"
              :value="f.value"
              :style="{ fontFamily: f.value }"
            >
              {{ f.label }}
            </option>
          </select>
        </div>
        <div class="space-y-2">
          <label class="block text-xs font-medium text-slate-600">폰트 크기</label>
          <input
            type="number"
            min="8"
            max="200"
            :value="formProps.fontSize ?? 24"
            class="w-full px-2 py-1 text-sm border border-slate-200 rounded"
            @input="updateProp('fontSize', parseNum(($event.target as HTMLInputElement).value))"
          />
        </div>
        <div class="space-y-2">
          <label class="block text-xs font-medium text-slate-600">텍스트 색상</label>
          <input
            type="color"
            :value="typeof formProps.fill === 'string' && formProps.fill.startsWith('#') ? formProps.fill : '#1F2937'"
            class="w-8 h-8 rounded border border-slate-200 cursor-pointer"
            @input="updateProp('fill', ($event.target as HTMLInputElement).value)"
          />
        </div>
        <div class="space-y-2">
          <label class="block text-xs font-medium text-slate-600">굵기</label>
          <select
            :value="displayFontWeight()"
            class="w-full px-2 py-1 text-sm border border-slate-200 rounded"
            @change="updateProp('fontWeight', ($event.target as HTMLSelectElement).value)"
          >
            <option v-for="w in FONT_WEIGHTS" :key="w.value" :value="w.value">
              {{ w.label }}
            </option>
          </select>
        </div>
        <div class="space-y-2">
          <label class="block text-xs font-medium text-slate-600">기울임</label>
          <select
            :value="formProps.fontStyle ?? 'normal'"
            class="w-full px-2 py-1 text-sm border border-slate-200 rounded"
            @change="updateProp('fontStyle', ($event.target as HTMLSelectElement).value)"
          >
            <option value="normal">없음</option>
            <option value="italic">기울임</option>
          </select>
        </div>
        <div class="space-y-2">
          <label class="block text-xs font-medium text-slate-600">정렬</label>
          <select
            :value="formProps.textAlign ?? 'left'"
            class="w-full px-2 py-1 text-sm border border-slate-200 rounded"
            @change="updateProp('textAlign', ($event.target as HTMLSelectElement).value)"
          >
            <option value="left">왼쪽</option>
            <option value="center">가운데</option>
            <option value="right">오른쪽</option>
          </select>
        </div>
        <div class="flex gap-4">
          <label class="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              :checked="formProps.underline ?? false"
              @change="updateProp('underline', ($event.target as HTMLInputElement).checked)"
            />
            <span class="text-xs text-slate-600">밑줄</span>
          </label>
          <label class="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              :checked="formProps.linethrough ?? false"
              @change="updateProp('linethrough', ($event.target as HTMLInputElement).checked)"
            />
            <span class="text-xs text-slate-600">취소선</span>
          </label>
        </div>
        <div class="space-y-2">
          <label class="block text-xs font-medium text-slate-600">배경 색상</label>
          <input
            type="color"
            :value="(formProps.textBackgroundColor && formProps.textBackgroundColor.startsWith('#')) ? formProps.textBackgroundColor : '#ffffff'"
            class="w-8 h-8 rounded border border-slate-200 cursor-pointer"
            @input="updateProp('textBackgroundColor', ($event.target as HTMLInputElement).value)"
          />
          <button
            type="button"
            class="ml-2 text-xs text-slate-500 hover:text-slate-700"
            @click="updateProp('textBackgroundColor', '')"
          >
            없음
          </button>
        </div>
        <div class="space-y-2">
          <label class="block text-xs font-medium text-slate-600">자간</label>
          <input
            type="number"
            min="-200"
            max="500"
            :value="formProps.charSpacing ?? 0"
            class="w-full px-2 py-1 text-sm border border-slate-200 rounded"
            @input="updateProp('charSpacing', parseNum(($event.target as HTMLInputElement).value))"
          />
        </div>
        <div class="space-y-2">
          <label class="block text-xs font-medium text-slate-600">행간</label>
          <input
            type="number"
            min="0.5"
            max="3"
            step="0.01"
            :value="formProps.lineHeight ?? 1.16"
            class="w-full px-2 py-1 text-sm border border-slate-200 rounded"
            @input="updateProp('lineHeight', parseFloat(($event.target as HTMLInputElement).value) || 1.16)"
          />
        </div>
      </template>
    </template>

    <p v-else class="text-sm text-slate-500">객체를 선택하면 속성이 표시됩니다.</p>
  </div>
</template>
