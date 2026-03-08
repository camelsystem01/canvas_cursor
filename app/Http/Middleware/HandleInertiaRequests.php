<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that is loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determine the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();
        $workspaces = [];
        $currentWorkspace = null;

        if ($user) {
            $workspaces = $user->workspaces()
                ->withPivot('role')
                ->get()
                ->map(fn ($w) => ['id' => $w->id, 'name' => $w->name, 'role' => $w->pivot->role])
                ->values()
                ->all();

            $currentId = session('current_workspace_id');
            if ($currentId) {
                $current = $user->workspaces()->where('workspaces.id', $currentId)->first();
                $currentWorkspace = $current ? ['id' => $current->id, 'name' => $current->name] : null;
            }
            if (!$currentWorkspace && count($workspaces) > 0) {
                $currentWorkspace = $workspaces[0];
            }
        }

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $user ? [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                ] : null,
            ],
            'workspaces' => $workspaces,
            'currentWorkspace' => $currentWorkspace,
        ];
    }
}
