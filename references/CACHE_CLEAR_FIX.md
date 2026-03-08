# cache:clear 실패 원인 및 해결

## 원인 분석

Laravel `cache:clear`는 다음 순서로 동작합니다:

1. `CACHE_STORE=file` → `storage/framework/cache/data/` 사용
2. 해당 디렉터리의 **하위 디렉터리**를 재귀적으로 삭제
3. `FileStore::flush()`가 `deleteDirectory()` 결과를 확인
4. **삭제 실패 시** → "Failed to clear cache. Make sure you have the appropriate permissions." 출력

### 실패 조건 (Laravel 소스 기준)

```php
// FileStore.php line 274-288
public function flush()
{
    if (! $this->files->isDirectory($this->directory)) {
        return false;  // ① storage/framework/cache/data 가 디렉터리가 아님
    }
    foreach ($this->files->directories($this->directory) as $directory) {
        $deleted = $this->files->deleteDirectory($directory);
        if (! $deleted || $this->files->exists($directory)) {
            return false;  // ② 삭제 실패 또는 삭제 후에도 디렉터리가 남아있음
        }
    }
    return true;
}
```

### 실제 원인 (가장 가능성 높음)

**root로 실행한 명령어가 storage 안에 root 소유 파일/디렉터리를 생성함**

- `composer install`, `php artisan migrate`, `php artisan key:generate` 등을 **root**로 실행
- 그 결과 `storage/framework/cache/data/` 내부가 root 소유로 생성됨
- `blogtour-site02`가 이 파일들을 삭제할 수 없음 (권한 없음)
- `deleteDirectory()`가 unlink/rmdir 실패 → 디렉터리가 남음 → `exists($directory)` true → flush() false

## 해결 방법

### 1단계: root로 소유권 수정 (반드시 root로 실행)

```bash
cd /home/blogtour-site02/htdocs/site02.blogtour.kr
chown -R blogtour-site02:blogtour-site02 storage bootstrap/cache
chmod -R 775 storage bootstrap/cache
```

### 2단계: root가 직접 캐시 디렉터리 비우기

```bash
rm -rf storage/framework/cache/data/*
```

하위 디렉터리까지 완전히 비우려면:

```bash
find storage/framework/cache/data -mindepth 1 -delete
```

### 3단계: site 사용자로 cache:clear 재시도

```bash
su - blogtour-site02
cd ~/htdocs/site02.blogtour.kr
php artisan cache:clear
```

## 앞으로 주의사항

- **Laravel/artisan 명령은 가급적 site 사용자로 실행**
- root로 해야 하는 작업(예: chown)은 최소화
- 배포 스크립트에서는 `su - blogtour-site02 -c "cd ~/htdocs/site02.blogtour.kr && php artisan migrate --force"` 형태로 실행
