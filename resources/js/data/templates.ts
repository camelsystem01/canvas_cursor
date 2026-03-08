/**
 * 템플릿 프리셋 데이터
 *
 * Stage 2 · Mission 2-5
 * Fabric loadFromJSON 호환 구조
 */
export interface TemplateDef {
  id: string
  name: string
  width: number
  height: number
  data: Record<string, unknown>
}

/** Fabric Canvas toJSON 호환 구조 */
function makeTemplate(
  name: string,
  width: number,
  height: number,
  objects: Record<string, unknown>[]
): TemplateDef {
  return {
    id: name.replace(/\s+/g, '-').toLowerCase(),
    name,
    width,
    height,
    data: {
      version: '7.0.0',
      objects,
      background: '#ffffff',
    },
  }
}

/** 공통 텍스트박스 객체 */
function textbox(
  text: string,
  left: number,
  top: number,
  width: number,
  fontSize = 24
): Record<string, unknown> {
  return {
    type: 'Textbox',
    version: '7.0.0',
    left,
    top,
    width,
    fontSize,
    fontFamily: 'Pretendard Variable',
    fill: '#1F2937',
    text,
    splitByGrapheme: true,
    originX: 'left',
    originY: 'top',
  }
}

/** 공통 사각형 객체 */
function rect(
  left: number,
  top: number,
  width: number,
  height: number,
  fill: string
): Record<string, unknown> {
  return {
    type: 'Rect',
    version: '7.0.0',
    left,
    top,
    width,
    height,
    fill,
    originX: 'left',
    originY: 'top',
  }
}

export const TEMPLATES: TemplateDef[] = [
  makeTemplate('SNS 포스트', 1080, 1080, [
    rect(0, 0, 1080, 1080, '#FEF3C7'),
    textbox('SNS 포스트 제목', 80, 100, 920, 48),
    textbox('내용을 입력하세요', 80, 200, 920, 28),
    rect(80, 900, 200, 60, '#4F46E5'),
    textbox('버튼', 130, 915, 100, 24),
  ]),
  makeTemplate('배너', 728, 90, [
    rect(0, 0, 728, 90, '#3B82F6'),
    textbox('배너 광고 문구', 20, 25, 688, 32),
    textbox('지금 바로 확인하세요', 20, 60, 688, 18),
  ]),
  makeTemplate('명함', 360, 216, [
    rect(0, 0, 360, 216, '#FFFFFF'),
    rect(0, 0, 360, 8, '#E5E7EB'),
    textbox('홍길동', 30, 40, 300, 28),
    textbox('대표이사', 30, 75, 300, 14),
    textbox('회사명 주식회사', 30, 100, 300, 16),
    textbox('02-1234-5678', 30, 130, 300, 14),
    textbox('example@email.com', 30, 155, 300, 12),
  ]),
  makeTemplate('포스터', 600, 848, [
    rect(0, 0, 600, 848, '#1E293B'),
    textbox('이벤트 포스터', 50, 100, 500, 56),
    textbox('2025년 3월 7일', 50, 200, 500, 24),
    textbox('장소: 서울시 강남구', 50, 250, 500, 20),
    rect(200, 700, 200, 60, '#EF4444'),
    textbox('참가 신청', 250, 715, 100, 24),
  ]),
  makeTemplate('전단지', 595, 842, [
    rect(0, 0, 595, 842, '#F8FAFC'),
    rect(0, 0, 595, 150, '#4F46E5'),
    textbox('전단지 제목', 40, 50, 515, 40),
    textbox('부제목을 입력하세요', 40, 100, 515, 20),
    textbox('본문 내용을 여기에 입력합니다.', 40, 200, 515, 18),
    textbox('연락처: 02-0000-0000', 40, 750, 515, 14),
  ]),
]

/** 프리셋 캔버스 사이즈 */
export const CANVAS_PRESETS = [
  { id: 'instagram', name: '인스타그램', width: 1080, height: 1080 },
  { id: 'youtube', name: '유튜브 썸네일', width: 1280, height: 720 },
  { id: 'a4', name: 'A4', width: 595, height: 842 },
  { id: 'business-card', name: '명함', width: 360, height: 216 },
  { id: 'banner', name: '배너', width: 728, height: 90 },
  { id: 'custom', name: '커스텀', width: 800, height: 600 },
] as const
