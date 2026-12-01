<?php

require __DIR__ . '/vendor/autoload.php';

$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use Illuminate\Support\Facades\DB;

echo "==========================================\n";
echo "检查教师用户 15750\n";
echo "==========================================\n\n";

// 1. 检查用户是否存在
$user = DB::table('users')->where('id', 15750)->first();
if ($user) {
    echo "✓ 用户 15750 存在\n";
    echo "  姓名: {$user->realname}\n";
    echo "  ID: {$user->id}\n\n";
} else {
    echo "✗ 用户 15750 不存在！\n\n";
    exit;
}

// 2. 检查该用户是否有课程（adminuid = 15750）
echo "==========================================\n";
echo "查询 adminuid=15750 的课程\n";
echo "==========================================\n\n";

$courses = DB::table('categories')
    ->where('adminuid', 15750)
    ->where('type', 'guided')
    ->whereNull('fid')
    ->get(['id', 'name', 'adminuid', 'groupid', 'isenable', 'createtime']);

echo "找到 {$courses->count()} 门课程\n\n";

if ($courses->count() > 0) {
    foreach ($courses as $course) {
        echo "课程 ID: {$course->id}\n";
        echo "  名称: {$course->name}\n";
        echo "  管理员UID: {$course->adminuid}\n";
        echo "  群组ID: {$course->groupid}\n";
        echo "  是否启用: {$course->isenable}\n";
        echo "  创建时间: " . date('Y-m-d H:i:s', $course->createtime) . "\n\n";
    }
} else {
    echo "没有找到任何课程！\n\n";
}

// 3. 检查测试课程是否存在
echo "==========================================\n";
echo "检查测试课程 3001 和 3002\n";
echo "==========================================\n\n";

$testCourses = DB::table('categories')
    ->whereIn('id', [3001, 3002])
    ->get(['id', 'name', 'adminuid', 'groupid', 'isenable', 'type', 'fid']);

if ($testCourses->count() > 0) {
    foreach ($testCourses as $course) {
        echo "课程 ID: {$course->id}\n";
        echo "  名称: {$course->name}\n";
        echo "  管理员UID: {$course->adminuid}\n";
        echo "  群组ID: {$course->groupid}\n";
        echo "  类型: {$course->type}\n";
        echo "  父ID: " . ($course->fid ?? 'NULL') . "\n";
        echo "  是否启用: {$course->isenable}\n\n";
    }
} else {
    echo "测试课程 3001 和 3002 不存在！\n";
    echo "可能SQL脚本还没有运行。\n\n";
}

// 4. 检查用户15750所在的群组和角色
echo "==========================================\n";
echo "检查用户 15750 的群组和角色\n";
echo "==========================================\n\n";

$groups = DB::table('groupusers as gu')
    ->join('groups as g', 'gu.groupid', '=', 'g.id')
    ->leftJoin('grouproles as gr', 'g.roleid', '=', 'gr.id')
    ->where('gu.uid', 15750)
    ->select('g.id', 'g.name as group_name', 'gr.zhname as role_name', 'gr.genre')
    ->get();

echo "用户 15750 所在群组: {$groups->count()} 个\n\n";

foreach ($groups as $group) {
    echo "群组 ID: {$group->id}\n";
    echo "  群组名称: {$group->group_name}\n";
    echo "  角色: {$group->role_name} ({$group->genre})\n\n";
}

echo "==========================================\n";
echo "检查完成\n";
echo "==========================================\n";
