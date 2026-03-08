<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * ProjectVersion — 프로젝트 버전 (캔버스 JSON 스냅샷)
 *
 * Stage 3 · Mission 3-3
 */
class ProjectVersion extends Model
{
    use HasFactory;

    protected $fillable = [
        'project_id',
        'canvas_data',
        'version',
    ];

    protected function casts(): array
    {
        return [
            'canvas_data' => 'array',
            'version' => 'integer',
        ];
    }

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }
}
