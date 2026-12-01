<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('groupusers', function (Blueprint $table) {
            $table->id(); // 主键
            $table->unsignedBigInteger('groupid'); // 对应 groups 表
            $table->unsignedBigInteger('uid');     // 对应用户 id

            $table->timestamps();

            // 外键约束（如果有对应表，可以加上）
            $table->foreign('groupid')->references('id')->on('groups')->onDelete('cascade');
            // $table->foreign('uid')->references('id')->on('users')->onDelete('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('groupusers');
    }
};
