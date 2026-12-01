<?php

require __DIR__.'/vendor/autoload.php';

$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use Illuminate\Support\Facades\DB;

echo "============================================\n";
echo "检查用户 26743 的课程权限\n";
echo "============================================\n\n";

// 1. 检查群组成员关系
echo "1. 用户26743的群组成员关系:\n";
echo str_repeat("-", 60) . "\n";
$groups = DB::table('groupusers')->where('uid', 26743)->get();
if ($groups->isEmpty()) {
    echo "❌ 用户26743不在任何群组中\n";
} else {
    foreach ($groups as $g) {
        $groupInfo = DB::table('groups as g')
            ->join('grouproles as gr', 'g.roleid', '=', 'gr.id')
            ->where('g.id', $g->groupid)
            ->select('g.name', 'gr.zhname')
            ->first();
        echo "  群组[{$g->groupid}]: {$groupInfo->name} - {$groupInfo->zhname}\n";
    }
    echo "总计: {$groups->count()} 个群组\n";
}

// 2. 检查能看到的课程
echo "\n2. 用户26743能看到的课程:\n";
echo str_repeat("-", 60) . "\n";
$courses = DB::table('categories as c')
    ->join('groupusers as gu', 'c.groupid', '=', 'gu.groupid')
    ->join('groups as g', 'gu.groupid', '=', 'g.id')
    ->join('grouproles as gr', 'g.roleid', '=', 'gr.id')
    ->where('gu.uid', 26743)
    ->where('c.type', 'guided')
    ->whereNull('c.fid')
    ->where('c.isenable', 'y')
    ->where('gr.name', 'guided')
    ->select('c.id', 'c.name', 'gr.zhname as role')
    ->get();

if ($courses->isEmpty()) {
    echo "❌ 用户26743看不到任何课程\n";
} else {
    foreach ($courses as $c) {
        echo "  课程[{$c->id}]: {$c->name} - {$c->role}\n";
    }
    echo "总计: {$courses->count()} 门课程\n";
}

// 3. 检查作业
echo "\n3. 用户26743能看到的作业:\n";
echo str_repeat("-", 60) . "\n";
$assignments = DB::table('categories as c')
    ->join('groupusers as gu', 'c.groupid', '=', 'gu.groupid')
    ->where('gu.uid', 26743)
    ->where('c.type', 'guided')
    ->whereNotNull('c.fid')
    ->where('c.isenable', 'y')
    ->select('c.id', 'c.name', 'c.fid as course_id')
    ->get();

if ($assignments->isEmpty()) {
    echo "❌ 用户26743看不到任何作业\n";
} else {
    foreach ($assignments as $a) {
        $courseName = DB::table('categories')->where('id', $a->course_id)->value('name');
        echo "  作业[{$a->id}]: {$a->name} (课程: {$courseName})\n";
    }
    echo "总计: {$assignments->count()} 个作业\n";
}

echo "\n============================================\n";
echo "检查完成\n";
echo "============================================\n";
