<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('export_histories', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('format', 20); // png, jpeg, svg, pdf
            $table->unsignedSmallInteger('dpi')->nullable();
            $table->decimal('quality', 3, 2)->nullable(); // 0.5~1 for jpeg
            $table->string('file_path')->nullable(); // 서버 저장 시 경로
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('export_histories');
    }
};
