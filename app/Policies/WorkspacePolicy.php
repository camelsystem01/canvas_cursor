<?php

namespace App\Policies;

use App\Models\User;
use App\Models\Workspace;
use App\Models\WorkspaceMember;

/**
 * WorkspacePolicy — 워크스페이스 권한
 *
 * Stage 4 · Mission 4-1
 */
class WorkspacePolicy
{
    public function view(User $user, Workspace $workspace): bool
    {
        return WorkspaceMember::where('workspace_id', $workspace->id)
            ->where('user_id', $user->id)
            ->exists();
    }

    public function update(User $user, Workspace $workspace): bool
    {
        $member = WorkspaceMember::where('workspace_id', $workspace->id)
            ->where('user_id', $user->id)
            ->first();
        return $member && $member->isAdmin();
    }

    public function delete(User $user, Workspace $workspace): bool
    {
        $member = WorkspaceMember::where('workspace_id', $workspace->id)
            ->where('user_id', $user->id)
            ->first();
        return $member && $member->isOwner();
    }
}
