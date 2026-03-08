# Git 업로드 단계별 가이드 (공부용)

아래 명령어는 **프로젝트 폴더에서** 실행하세요. (`F:\canavs_builder_cursor`)

---

## 0. 준비: 올리지 말아야 할 것

- **`.env`** → 비밀키, DB 비밀번호 등이 있어서 **절대** Git에 올리면 안 됨 (이미 .gitignore에 있음)
- **`database/database.sqlite`** → 내 PC 전용 DB 파일 (역시 .gitignore에 추가해 둠)
- **`vendor/`, `node_modules/`** → `composer install`, `pnpm install`로 다시 받으면 되므로 올리지 않음

`.gitignore`에 있는 파일/폴더는 `git add` 해도 자동으로 제외됩니다.

---

## 1단계: 현재 상태 보기

```bash
git status
```

**의미:**  
- **수정된 파일(modified)**, **새 파일(untracked)** 목록을 보여줌  
- 어떤 변경이 커밋 대기 중인지 확인할 때 씀

---

## 2단계: 올릴 파일 고르기 (스테이징)

### 방법 A — 변경된 것만 골라서 추가

```bash
git add app/Http/Controllers/Controller.php
git add resources/js/app.js
git add resources/js/Pages/Auth/Login.vue
git add vite.config.js
git add .npmrc
git add serve.bat
git add .gitignore
```

**의미:**  
- `git add <파일경로>` → 그 파일을 **“다음 커밋에 포함할 예정”**으로 표시함 (스테이징)
- 여러 번 나눠서 `git add` 해도 됨

### 방법 B — 수정·추가된 것 한 번에 추가 (주의)

```bash
git add .
```

**의미:**  
- 현재 폴더 아래 **변경·추가된 파일 전부**를 스테이징  
- `.gitignore`에 있는 파일은 자동으로 제외됨  
- **의도치 않은 파일까지 들어갈 수 있으니** `git status`로 한 번 확인하는 습관이 좋음

---

## 3단계: 커밋 만들기 (로컬에 기록)

```bash
git commit -m "로컬 개발 환경 설정 및 기본 화면 구현"
```

**의미:**  
- 지금까지 `git add` 한 내용을 **한 덩어리 기록(커밋)**으로 남김  
- `-m "메시지"` → 이 커밋이 **무슨 변경인지** 설명하는 문구 (나중에 히스토리 볼 때 중요)  
- 아직 **원격(GitHub 등)에는 안 올라감**, 내 PC에만 저장됨

---

## 4단계: 원격 저장소 정하기 (처음 한 번만)

이미 `origin`이 있으면 생략하고 5단계로.

### 새 GitHub 저장소에 올리는 경우

1. GitHub에서 **New repository**로 빈 저장소 만듦 (README 추가 안 해도 됨)
2. 아래처럼 **내 저장소 주소**로 연결:

```bash
git remote remove origin
git remote add origin https://github.com/내아이디/저장소이름.git
```

**의미:**  
- `git remote add origin <URL>` → “이 프로젝트의 원격 이름을 `origin`으로 하고, 주소는 이 URL로 하자”  
- `git remote remove origin` → 기존에 clone 했던 원본 저장소 연결을 끊고, **내 저장소**로 바꿀 때 사용

### 기존 origin 그대로 쓸 때

```bash
git remote -v
```

**의미:**  
- `origin`이 가리키는 URL 확인  
- 이미 내 저장소면 4단계는 건너뛰고 5단계로 진행

---

## 5단계: 원격에 올리기 (푸시)

```bash
git push -u origin main
```

**의미:**  
- `git push` → 로컬의 **커밋**을 원격 저장소로 보냄  
- `origin` → 4단계에서 정한 원격 이름  
- `main` → 올릴 **브랜치 이름** (보통 기본 브랜치가 `main`)  
- `-u origin main` → “앞으로 `git push`만 쳐도 `origin main`으로 보내라”고 기억시킴 (처음 한 번만 하면 됨)

이후에는:

```bash
git push
```

만 해도 같은 브랜치로 푸시됩니다.

---

## 한 번에 정리 (이미 origin이 내 저장소일 때)

```bash
cd F:\canavs_builder_cursor
git status
git add .
git status
git commit -m "로컬 개발 환경 설정 및 기본 화면 구현"
git push -u origin main
```

---

## 자주 쓰는 명령어 요약

| 명령어 | 설명 |
|--------|------|
| `git status` | 변경/스테이징 상태 확인 |
| `git add <파일>` | 스테이징 (커밋할 목록에 넣기) |
| `git commit -m "메시지"` | 로컬에 커밋 만들기 |
| `git push` | 원격 저장소로 올리기 |
| `git pull` | 원격 변경사항 받아오기 |
| `git remote -v` | 원격 저장소 URL 확인 |

---

## 주의사항

- **`.env`는 절대 커밋하지 마세요.** (이미 .gitignore에 있음)
- 푸시 전에 `git status`로 한 번 더 확인하는 습관을 들이면 실수 줄어듦.
- `git push` 전에 `git pull`로 원격 변경이 있으면 먼저 받고 나서 푸시하는 것이 안전합니다.
