# 관리자 계정 생성 (Tinker)

## 방법 1: Tinker에서 직접 실행

```bash
php artisan tinker
```

tinker 프롬프트에서 아래를 **한 줄씩** 입력하세요:

```php
$u = App\Models\User::create(['name' => '관리자', 'email' => 'myid1973@gmail.com', 'password' => '비밀번호123!']);
$w = App\Models\Workspace::create(['name' => '내 워크스페이스', 'business_number' => null, 'industry' => null]);
App\Models\WorkspaceMember::create(['workspace_id' => $w->id, 'user_id' => $u->id, 'role' => 'owner']);
```

- `email`: 로그인 시 사용할 **이메일 주소** (고유해야 함)
- `password`: 평문 비밀번호 (자동 해시됨)
- `name`: 화면에 표시될 이름

종료: `exit` 입력

---

## 방법 2: 한 번에 실행

```bash
php artisan tinker --execute="
\$u = App\Models\User::create(['name' => '관리자', 'email' => 'myid1973@gmail.com', 'password' => '비밀번호123!']);
\$w = App\Models\Workspace::create(['name' => '내 워크스페이스', 'business_number' => null, 'industry' => null]);
App\Models\WorkspaceMember::create(['workspace_id' => \$w->id, 'user_id' => \$u->id, 'role' => 'owner']);
echo '생성 완료: ' . \$u->email;
"
```

이메일과 비밀번호를 원하는 값으로 바꾸세요.
