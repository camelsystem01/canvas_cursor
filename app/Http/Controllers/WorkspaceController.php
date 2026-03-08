<?php

namespace App\Http\Controllers;

use App\Models\Workspace;
use App\Models\WorkspaceInvitation;
use App\Models\WorkspaceMember;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

/**
 * WorkspaceController — 워크스페이스 CRUD, 전환, 초대
 *
 * Stage 4 · Mission 4-1
 */
class WorkspaceController extends Controller
{
    public function index(Request $request): Response
    {
        $workspaces = $request->user()
            ->workspaces()
            ->withPivot('role')
            ->get()
            ->map(fn ($w) => [
                'id' => $w->id,
                'name' => $w->name,
                'role' => $w->pivot->role,
            ]);

        return Inertia::render('Workspace/Index', [
            'workspaces' => $workspaces,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'business_number' => ['nullable', 'string', 'max:20'],
            'industry' => ['nullable', 'string', 'max:100'],
        ]);

        $workspace = Workspace::create([
            'name' => $validated['name'],
            'business_number' => $validated['business_number'] ?? null,
            'industry' => $validated['industry'] ?? null,
        ]);

        $workspace->members()->attach($request->user()->id, ['role' => 'owner']);
        session(['current_workspace_id' => $workspace->id]);

        return redirect()->route('dashboard');
    }

    public function show(Request $request, Workspace $workspace): Response
    {
        $this->authorize('view', $workspace);

        $members = $workspace->memberPivots()
            ->with('user:id,name,email')
            ->get()
            ->map(fn ($m) => [
                'id' => $m->id,
                'user_id' => $m->user_id,
                'name' => $m->user->name,
                'email' => $m->user->email,
                'role' => $m->role,
            ]);

        $invitations = $workspace->invitations()
            ->where('expires_at', '>', now())
            ->get(['id', 'email', 'role', 'expires_at']);

        $myRole = WorkspaceMember::where('workspace_id', $workspace->id)
            ->where('user_id', $request->user()->id)
            ->value('role');

        return Inertia::render('Workspace/Show', [
            'workspace' => $workspace,
            'members' => $members,
            'invitations' => $invitations,
            'canInvite' => in_array($myRole, ['owner', 'admin'], true),
        ]);
    }

    public function update(Request $request, Workspace $workspace)
    {
        $this->authorize('update', $workspace);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'business_number' => ['nullable', 'string', 'max:20'],
            'industry' => ['nullable', 'string', 'max:100'],
        ]);

        $workspace->update($validated);

        return back();
    }

    public function switch(Request $request)
    {
        $validated = $request->validate([
            'workspace_id' => ['required', 'exists:workspaces,id'],
        ]);

        $member = WorkspaceMember::where('workspace_id', $validated['workspace_id'])
            ->where('user_id', $request->user()->id)
            ->firstOrFail();

        session(['current_workspace_id' => $member->workspace_id]);

        return redirect()->route('dashboard');
    }

    public function invite(Request $request, Workspace $workspace)
    {
        $this->authorize('update', $workspace);

        $validated = $request->validate([
            'email' => ['required', 'email'],
            'role' => ['required', 'string', 'in:admin,editor,viewer'],
        ]);

        $user = \App\Models\User::where('email', $validated['email'])->first();
        if ($user && $workspace->members()->where('user_id', $user->id)->exists()) {
            return back()->withErrors(['email' => '이미 멤버입니다.']);
        }
        if ($workspace->invitations()->where('email', $validated['email'])->where('expires_at', '>', now())->exists()) {
            return back()->withErrors(['email' => '이미 초대가 발송되었습니다.']);
        }

        $invitation = $workspace->invitations()->create([
            'email' => $validated['email'],
            'role' => $validated['role'],
            'token' => Str::random(64),
            'expires_at' => now()->addDays(7),
        ]);

        // TODO: 이메일 발송 (Mail::to(...)->send(new WorkspaceInvitationMail(...)))

        return back()->with('invited', $validated['email']);
    }

    public function acceptInvitation(Request $request, string $token)
    {
        $invitation = WorkspaceInvitation::where('token', $token)
            ->where('expires_at', '>', now())
            ->firstOrFail();

        if ($invitation->workspace->members()->where('user_id', $request->user()->id)->exists()) {
            $invitation->delete();
            return redirect()->route('dashboard');
        }

        $invitation->workspace->members()->attach($request->user()->id, ['role' => $invitation->role]);
        $invitation->delete();
        session(['current_workspace_id' => $invitation->workspace_id]);

        return redirect()->route('dashboard');
    }
}
