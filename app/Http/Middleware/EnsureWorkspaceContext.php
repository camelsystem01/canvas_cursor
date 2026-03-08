<?php

namespace App\Http\Middleware;

use App\Models\Workspace;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * EnsureWorkspaceContext — 현재 워크스페이스 세션 설정
 *
 * Stage 4 · Mission 4-1
 */
class EnsureWorkspaceContext
{
    public function handle(Request $request, Closure $next): Response
    {
        if (!$request->user()) {
            return $next($request);
        }

        $workspaceIds = $request->user()
            ->workspaceMembers()
            ->pluck('workspace_id');

        if ($workspaceIds->isEmpty()) {
            $workspace = Workspace::create([
                'name' => '내 워크스페이스',
                'business_number' => null,
                'industry' => null,
            ]);
            $workspace->members()->attach($request->user()->id, ['role' => 'owner']);
            $workspaceIds = collect([$workspace->id]);
        }

        $currentId = session('current_workspace_id');
        if (!$currentId || !$workspaceIds->contains($currentId)) {
            session(['current_workspace_id' => $workspaceIds->first()]);
        }

        return $next($request);
    }
}
