<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Storage;

/**
 * Asset — 사용자 업로드 이미지
 *
 * Stage 3 · Mission 3-4
 */
class Asset extends Model
{
    protected $fillable = [
        'user_id',
        'filename',
        'path',
        'thumbnail_path',
        'size',
        'mime_type',
    ];

    protected function casts(): array
    {
        return [
            'size' => 'integer',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /** 공개 URL (storage/app/public) */
    public function getUrlAttribute(): string
    {
        return Storage::url($this->path);
    }

    /** 썸네일 URL */
    public function getThumbnailUrlAttribute(): ?string
    {
        return $this->thumbnail_path ? Storage::url($this->thumbnail_path) : $this->url;
    }
}
