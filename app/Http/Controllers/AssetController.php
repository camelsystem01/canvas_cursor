<?php

namespace App\Http\Controllers;

use App\Models\Asset;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\File;

/**
 * AssetController — 이미지 업로드, 목록, 삭제
 *
 * Stage 3 · Mission 3-4
 */
class AssetController extends Controller
{
    private const MAX_SIZE = 10 * 1024 * 1024; // 10MB
    private const ALLOWED_MIMES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

    public function index(Request $request)
    {
        $assets = $request->user()
            ->assets()
            ->orderByDesc('created_at')
            ->get()
            ->map(fn (Asset $a) => [
                'id' => $a->id,
                'filename' => $a->filename,
                'url' => $a->url,
                'thumbnail_url' => $a->thumbnail_url,
                'size' => $a->size,
            ]);

        return response()->json(['assets' => $assets]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'file' => [
                'required',
                'file',
                'max:' . (self::MAX_SIZE / 1024), // KB
                File::types(['jpg', 'jpeg', 'png', 'gif', 'webp']),
            ],
        ]);

        $file = $request->file('file');
        $mime = $file->getMimeType();
        if (!in_array($mime, self::ALLOWED_MIMES, true)) {
            return response()->json(['error' => '허용되지 않는 파일 형식입니다. (jpg, png, gif, webp만 가능)'], 422);
        }

        $ext = $file->getClientOriginalExtension() ?: 'jpg';
        $uuid = Str::uuid();
        $path = $file->storeAs(
            'assets/' . $request->user()->id,
            $uuid . '.' . $ext,
            'public'
        );

        $asset = $request->user()->assets()->create([
            'filename' => $file->getClientOriginalName(),
            'path' => $path,
            'size' => $file->getSize(),
            'mime_type' => $mime,
        ]);

        return response()->json([
            'asset' => [
                'id' => $asset->id,
                'filename' => $asset->filename,
                'url' => $asset->url,
                'thumbnail_url' => $asset->thumbnail_url,
                'size' => $asset->size,
            ],
        ], 201);
    }

    public function destroy(Request $request, Asset $asset)
    {
        $this->authorize('delete', $asset);

        Storage::disk('public')->delete($asset->path);
        if ($asset->thumbnail_path) {
            Storage::disk('public')->delete($asset->thumbnail_path);
        }
        $asset->delete();

        return response()->json(['deleted' => true]);
    }
}
