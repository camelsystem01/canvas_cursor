# Canvas Design Builder — 처음부터 새 배포 가이드

배포 대상: **site02.blogtour.kr** (IP: 49.247.202.237)  
서버 경로: `/home/blogtour-site02/htdocs/site02.blogtour.kr/`  
Document Root: `site02.blogtour.kr/public`

---

## 1단계: 서버 DB 초기화

DB 테이블을 지우고 다시 만들 준비를 합니다.

### 1-1. phpMyAdmin 또는 SSH에서 실행

```sql
USE `blogtour-site02`;

SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS `workspace_invitations`;
DROP TABLE IF EXISTS `workspace_members`;
DROP TABLE IF EXISTS `export_histories`;
DROP TABLE IF EXISTS `project_versions`;
DROP TABLE IF EXISTS `assets`;
DROP TABLE IF EXISTS `projects`;
DROP TABLE IF EXISTS `workspaces`;
DROP TABLE IF EXISTS `users`;
DROP TABLE IF EXISTS `migrations`;

SET FOREIGN_KEY_CHECKS = 1;
```

또는 SSH에서:

```bash
mysql -u blogtour-site02 -p blogtour-site02 < /home/blogtour-site02/htdocs/site02.blogtour.kr/database/sql/fresh_install.sql
```

---

## 2단계: 서버 기존 파일 삭제

서버의 기존 프로젝트 디렉터리를 비웁니다.

```bash
cd /home/blogtour-site02/htdocs
rm -rf site02.blogtour.kr
mkdir site02.blogtour.kr
chown blogtour-site02:blogtour-site02 site02.blogtour.kr
```

---

## 3단계: 로컬에서 빌드

로컬 PC에서 실행합니다.

```bash
cd cdb
pnpm install
pnpm build
composer install --no-dev --optimize-autoloader
```

---

## 4단계: 배포할 파일 업로드

아래 전체를 `site02.blogtour.kr` 디렉터리에 업로드합니다.

**업로드 대상:**
- `app/`
- `bootstrap/`
- `config/`
- `database/`
- `public/` (전체, `build/` 포함)
- `resources/`
- `routes/`
- `storage/` (디렉터리 구조만, `storage/app/`, `storage/framework/`, `storage/logs/` 등)
- `vendor/`
- `artisan`
- `composer.json`
- `composer.lock`

**업로드 제외:**
- `.env` (서버에서 별도 생성)
- `node_modules/`
- `.git/`

---

## 5단계: 서버 .env 생성

서버 `site02.blogtour.kr` 디렉터리에 `.env` 파일을 만듭니다.

```bash
cd /home/blogtour-site02/htdocs/site02.blogtour.kr
nano .env
```

아래 내용을 그대로 붙여넣고 저장합니다.

```
APP_NAME="Canvas Design Builder"
APP_ENV=production
APP_KEY=
APP_DEBUG=false
APP_URL=https://site02.blogtour.kr

APP_LOCALE=ko
APP_FALLBACK_LOCALE=ko

LOG_CHANNEL=stack
LOG_LEVEL=error

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=blogtour-site02
DB_USERNAME=blogtour-site02
DB_PASSWORD=ZnoN5KizhifwbScC53Zc

SESSION_DRIVER=file
SESSION_LIFETIME=120

CACHE_STORE=file
QUEUE_CONNECTION=sync

FILESYSTEM_DISK=local
```

---

## 6단계: site 사용자로 전환

**반드시 root가 아닌 site 사용자로 실행합니다.**

```bash
su - blogtour-site02
```

(또는 SFTP/SSH로 blogtour-site02로 직접 접속)

---

## 7단계: Laravel 설정 (blogtour-site02 사용자로 실행)

```bash
cd ~/htdocs/site02.blogtour.kr
```

### 7-1. APP_KEY 생성

```bash
php artisan key:generate
```

### 7-2. storage 디렉터리 구조 및 권한

```bash
mkdir -p storage/framework/cache/data storage/framework/sessions storage/framework/views storage/logs storage/app/public
chmod -R 775 storage bootstrap/cache
```

### 7-3. 마이그레이션

```bash
php artisan migrate --force
```

### 7-4. 스토리지 링크

```bash
php artisan storage:link
```

### 7-5. 캐시

```bash
php artisan config:cache
php artisan route:cache
php artisan view:cache
```

`cache:clear`는 실행하지 않습니다. (config/route/view cache만 사용)

---

## 8단계: 관리자 계정 생성

```bash
php artisan tinker
```

tinker 안에서:

```php
$u = App\Models\User::create(['name' => '관리자', 'email' => 'myid1973@gmail.com', 'password' => '비밀번호123!']);
```

```php
$w = App\Models\Workspace::create(['name' => '내 워크스페이스', 'business_number' => null, 'industry' => null]);
```

```php
$wm = new App\Models\WorkspaceMember();
$wm->workspace_id = $w->id;
$wm->user_id = $u->id;
$wm->role = 'owner';
$wm->save();
```

```php
exit
```

---

## 9단계: 접속 확인

브라우저에서 `https://site02.blogtour.kr` 접속 후 로그인:

- 이메일: `myid1973@gmail.com`
- 비밀번호: (8단계에서 지정한 비밀번호)

---

## 체크리스트 요약

| 단계 | 작업 | 실행 사용자 |
|------|------|-------------|
| 1 | DB 테이블 삭제 | - |
| 2 | 서버 기존 파일 삭제 | root |
| 3 | 로컬 빌드 | 로컬 |
| 4 | 파일 업로드 | - |
| 5 | .env 생성 | blogtour-site02 또는 root |
| 6 | site 사용자 전환 | - |
| 7 | key:generate, migrate, storage:link, cache | **blogtour-site02** |
| 8 | 관리자 생성 | **blogtour-site02** |
| 9 | 접속 확인 | - |

---

## 중요 원칙

- **artisan, composer** → `blogtour-site02`로 실행
- **chown, rm, mkdir** 등 → root 필요 시에만 root 사용
- storage, bootstrap/cache 소유자: `blogtour-site02`
