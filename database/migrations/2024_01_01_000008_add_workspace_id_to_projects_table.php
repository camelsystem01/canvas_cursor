<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('projects', function (Blueprint $table) {
            $table->foreignId('workspace_id')->nullable()->after('user_id')->constrained()->cascadeOnDelete();
        });

        // 기존 사용자별로 개인 워크스페이스 생성 및 프로젝트 연결
        $userIdsWithProjects = DB::table('projects')->distinct()->pluck('user_id');
        foreach ($userIdsWithProjects as $userId) {
            $wsId = DB::table('workspaces')->insertGetId([
                'name' => '내 워크스페이스',
                'business_number' => null,
                'industry' => null,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
            DB::table('workspace_members')->insert([
                'workspace_id' => $wsId,
                'user_id' => $userId,
                'role' => 'owner',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
            DB::table('projects')->where('user_id', $userId)->update(['workspace_id' => $wsId]);
        }

        // 프로젝트 없는 사용자에게도 워크스페이스 생성
        $userIdsWithWorkspace = DB::table('workspace_members')->distinct()->pluck('user_id');
        $allUserIds = DB::table('users')->pluck('id');
        foreach ($allUserIds as $userId) {
            if ($userIdsWithWorkspace->contains($userId)) {
                continue;
            }
            $wsId = DB::table('workspaces')->insertGetId([
                'name' => '내 워크스페이스',
                'business_number' => null,
                'industry' => null,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
            DB::table('workspace_members')->insert([
                'workspace_id' => $wsId,
                'user_id' => $userId,
                'role' => 'owner',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        // workspace_id는 backfill로 모두 설정됨 (nullable 유지하여 호환성 확보)
    }

    public function down(): void
    {
        Schema::table('projects', function (Blueprint $table) {
            $table->dropForeign(['workspace_id']);
        });
    }
};
