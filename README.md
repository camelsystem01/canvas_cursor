# Canvas Design Builder (CDB) — Laravel + Inertia + Vue

Stage 3 · Mission 3-1: Laravel 11 + Inertia.js + Vue 3 통합

## 구조

- **백엔드:** Laravel 11
- **프론트엔드:** Inertia.js + Vue 3 + Pinia + Fabric.js
- **스타일:** Tailwind CSS

## 실행 방법

### 사전 요구사항

- PHP 8.2+
- Composer
- Node.js 20+ / pnpm 8.x

### 1. 의존성 설치

```bash
cd cdb
composer install
cp .env.example .env
php artisan key:generate
pnpm install
```

### 2. 개발 서버 실행

```bash
# 터미널 1: Vite (프론트엔드)
pnpm dev

# 터미널 2: Laravel (백엔드)
php artisan serve
```

브라우저에서 http://localhost:8000 접속

### 3. 프로덕션 빌드

```bash
pnpm build
```

## 페이지

| 경로 | 설명 |
|------|------|
| `/` | 대시보드 |
| `/editor` | 캔버스 에디터 (Stage 2 에디터 마이그레이션) |
| `/settings` | 설정 |

## PHP 없이 프론트엔드만 빌드

```bash
pnpm install
pnpm build
```

빌드 결과는 `public/build/`에 생성됩니다.
