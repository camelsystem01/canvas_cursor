<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * ExportHistory — 내보내기 히스토리
 *
 * Stage 3 · Mission 3-5
 */
class ExportHistory extends Model
{
    protected $fillable = [
        'project_id',
        'user_id',
        'format',
        'dpi',
        'quality',
        'file_path',
    ];

    protected function casts(): array
    {
        return [
            'dpi' => 'integer',
            'quality' => 'float',
        ];
    }

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
