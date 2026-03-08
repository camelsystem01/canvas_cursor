# GitHub 업로드 순서

## 사전 준비

- GitHub 계정
- Git 설치 (`git --version`으로 확인)
- (선택) GitHub CLI 또는 SSH 키 설정

---

## 1단계: 빌드 완료 확인

`.gitignore`에서 `/public/build`를 제외했으므로 빌드 결과물이 커밋됩니다.  
업로드 전에 로컬에서 한 번 빌드해 둡니다.

```bash
cd cdb
pnpm build
```

---

## 2단계: Git 저장소 초기화

```bash
cd cdb
git init
```

---

## 3단계: 기본 설정 (최초 1회)

이름·이메일이 아직 없다면:

```bash
git config user.name "본인이름"
git config user.email "myid1973@gmail.com"
```

---

## 4단계: .gitignore 확인

다음 항목은 커밋되지 않도록 설정되어 있습니다:

- `.env` (서버에서 별도 생성)
- `vendor/` (서버에서 `composer install` 실행)
- `node_modules/`
- `/public/build` (배포 시 빌드 결과물 포함하려면 이 줄을 .gitignore에서 제거)

> 현재 `/public/build`는 **포함**되도록 설정되어 있습니다. 서버에 Node가 없어도 배포 가능합니다.

---

## 5단계: 파일 추가 및 첫 커밋

```bash
git add .
git status
```

`.env`가 나오면 안 됩니다. 나온다면 `.gitignore`를 확인하세요.

```bash
git commit -m "feat: Canvas Design Builder 초기 배포 (Laravel 12 + Inertia + Vue 3)"
```

---

## 6단계: GitHub 저장소 생성

1. https://github.com/new 접속
2. Repository name: `cdb` 또는 `canvas-design-builder`
3. Private / Public 선택
4. **README, .gitignore 추가하지 말 것** (이미 로컬에 있음)
5. "Create repository" 클릭

---

## 7단계: 원격 저장소 연결 및 푸시

GitHub에서 안내하는 URL을 사용합니다.

**HTTPS 예시:**
```bash
git remote add origin https://github.com/YOUR_USERNAME/cdb.git
git branch -M main
git push -u origin main
```

**SSH 예시:**
```bash
git remote add origin git@github.com:YOUR_USERNAME/cdb.git
git branch -M main
git push -u origin main
```

> `YOUR_USERNAME`을 본인 GitHub 사용자명으로 바꾸세요.

---

## 8단계: 인증 (필요 시)

HTTPS를 쓰는 경우:

- GitHub 비밀번호 대신 **Personal Access Token** 사용
- 또는 브라우저/자격 증명 관리자로 로그인

SSH를 쓰는 경우:

- SSH 키 등록이 되어 있어야 함

---

## 요약 순서

| 순서 | 작업 | 명령어 |
|------|------|--------|
| 1 | 빌드 | `pnpm build` |
| 2 | Git 초기화 | `git init` |
| 3 | 설정 (1회) | `git config user.name "이름"` 등 |
| 4 | 파일 추가 | `git add .` |
| 5 | 첫 커밋 | `git commit -m "메시지"` |
| 6 | GitHub 저장소 생성 | 브라우저에서 |
| 7 | 원격 추가 | `git remote add origin URL` |
| 8 | 푸시 | `git push -u origin main` |
