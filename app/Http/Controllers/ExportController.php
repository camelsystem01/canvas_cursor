<?php

namespace App\Http\Controllers;

use App\Models\ExportHistory;
use App\Models\Project;
use Illuminate\Http\Request;

/**
 * ExportController — 내보내기 히스토리 기록
 *
 * Stage 3 · Mission 3-5
 */
class ExportController extends Controller
{
    public function store(Request $request, Project $project)
    {
        $this->authorize('view', $project);

        $validated = $request->validate([
            'format' => ['required', 'string', 'in:png,jpeg,svg,pdf'],
            'dpi' => ['nullable', 'integer', 'in:72,150,300'],
            'quality' => ['nullable', 'numeric', 'min:0.5', 'max:1'],
        ]);

        ExportHistory::create([
            'project_id' => $project->id,
            'user_id' => $request->user()->id,
            'format' => $validated['format'],
            'dpi' => $validated['dpi'] ?? null,
            'quality' => $validated['quality'] ?? null,
        ]);

        return response()->json(['recorded' => true]);
    }
}
