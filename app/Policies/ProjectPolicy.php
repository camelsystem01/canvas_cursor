<?php

namespace App\Policies;

use App\Models\Project;
use App\Models\User;

/**
 * ProjectPolicy — 프로젝트 권한
 *
 * Stage 3 · Mission 3-3
 * Stage 4 · Mission 4-1: 워크스페이스 멤버십 기반
 */
class ProjectPolicy
{
    public function view(User $user, Project $project): bool
    {
        return $user->workspaces()->where('workspaces.id', $project->workspace_id)->exists();
    }

    public function update(User $user, Project $project): bool
    {
        $member = $user->workspaceMembers()->where('workspace_id', $project->workspace_id)->first();
        return $member && $member->canEdit();
    }

    public function delete(User $user, Project $project): bool
    {
        $member = $user->workspaceMembers()->where('workspace_id', $project->workspace_id)->first();
        return $member && $member->isAdmin();
    }
}
