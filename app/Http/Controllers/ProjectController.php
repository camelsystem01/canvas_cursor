<?php

namespace App\Http\Controllers;

use App\Models\Project;
use App\Models\ProjectVersion;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * ProjectController — 프로젝트 CRUD + 자동 저장
 *
 * Stage 3 · Mission 3-3
 */
class ProjectController extends Controller
{
    public function index(Request $request): Response
    {
        $workspaceId = session('current_workspace_id');
        if (!$workspaceId) {
            return Inertia::render('Dashboard', ['projects' => []]);
        }

        $projects = Project::where('workspace_id', $workspaceId)
            ->orderByDesc('updated_at')
            ->get();

        return Inertia::render('Dashboard', [
            'projects' => $projects,
        ]);
    }

    public function store(Request $request)
    {
        $workspaceId = session('current_workspace_id');
        if (!$workspaceId) {
            return redirect()->route('dashboard')->withErrors(['workspace' => '워크스페이스를 선택해 주세요.']);
        }

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'width' => ['required', 'integer', 'min:100', 'max:4000'],
            'height' => ['required', 'integer', 'min:100', 'max:4000'],
        ]);

        $project = $request->user()->projects()->create([
            'workspace_id' => $workspaceId,
            'title' => $validated['title'],
            'canvas_width' => $validated['width'],
            'canvas_height' => $validated['height'],
        ]);

        $project->versions()->create([
            'canvas_data' => [
                'version' => '7.0.0',
                'objects' => [],
                'background' => '#ffffff',
            ],
        ]);

        return redirect()->route('editor', ['project' => $project->id]);
    }

    public function show(Request $request, Project $project): Response
    {
        $this->authorize('view', $project);

        $latestVersion = $project->versions()->latest()->first();
        $canvasData = $latestVersion?->canvas_data;
        if (is_string($canvasData)) {
            $canvasData = json_decode($canvasData, true) ?? [];
        }

        return Inertia::render('Editor', [
            'project' => $project,
            'canvasData' => $canvasData,
        ]);
    }

    public function update(Request $request, Project $project)
    {
        $this->authorize('update', $project);

        $validated = $request->validate([
            'canvas_data' => ['required', 'array'],
        ]);

        $project->versions()->create([
            'canvas_data' => $validated['canvas_data'],
        ]);

        $project->touch();

        return response()->json(['saved' => true]);
    }

    public function destroy(Request $request, Project $project)
    {
        $this->authorize('delete', $project);

        $project->delete();

        return redirect()->route('dashboard');
    }

    public function clone(Request $request, Project $project)
    {
        $this->authorize('view', $project);

        $latestVersion = $project->versions()->latest()->first();
        $canvasData = $latestVersion?->canvas_data;
        if (is_string($canvasData)) {
            $canvasData = json_decode($canvasData, true) ?? ['version' => '7.0.0', 'objects' => [], 'background' => '#ffffff'];
        } else {
            $canvasData = $canvasData ?? ['version' => '7.0.0', 'objects' => [], 'background' => '#ffffff'];
        }

        $newProject = $request->user()->projects()->create([
            'workspace_id' => $project->workspace_id,
            'title' => $project->title . ' (복사본)',
            'canvas_width' => $project->canvas_width,
            'canvas_height' => $project->canvas_height,
        ]);

        $newProject->versions()->create([
            'canvas_data' => $canvasData,
        ]);

        return redirect()->route('editor', ['project' => $newProject->id]);
    }
}
