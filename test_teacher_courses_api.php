<?php

require __DIR__ . '/vendor/autoload.php';

$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

echo "==========================================\n";
echo "测试教师课程接口\n";
echo "==========================================\n\n";

// 模拟登录用户 15750
$user = DB::table('users')->where('id', 15750)->first();
if (!$user) {
    echo "✗ 用户 15750 不存在！\n";
    exit;
}

echo "✓ 模拟登录用户: {$user->realname} (ID: {$user->id})\n\n";

// 执行与 Teacher\Courses\DatasetController 相同的查询
echo "==========================================\n";
echo "执行教师课程查询 (与 DatasetController 相同)\n";
echo "==========================================\n\n";

$courses = DB::table('categories as c')
    ->leftJoin('users as creator', 'c.creatoruuid', '=', 'creator.id')
    ->where('c.adminuid', $user->id)  // 教师是管理员
    ->where('c.type', 'guided')
    ->whereNull('c.fid')  // 只查询顶级课程
    ->select(
        'c.id',
        'c.name as courseName',
        'creator.realname as creatorName',
        'c.createtime as startDate',
        'c.modifytime as endDate',
        DB::raw("CASE WHEN c.isenable = 'y' THEN 'active' ELSE 'ended' END as status"),
        'c.remark as description'
    )
    ->orderByDesc('c.modifytime')
    ->get();

echo "查询结果: 找到 {$courses->count()} 门课程\n\n";

if ($courses->count() === 0) {
    echo "✗ 没有找到任何课程！\n\n";
    
    // 调试：看看是否有任何 type='guided' 且 fid=NULL 的课程
    echo "调试信息:\n";
    $allGuidedCourses = DB::table('categories')
        ->where('type', 'guided')
        ->whereNull('fid')
        ->get(['id', 'name', 'adminuid']);
    
    echo "所有 type='guided' 且 fid=NULL 的课程: {$allGuidedCourses->count()} 门\n";
    foreach ($allGuidedCourses as $c) {
        echo "  ID: {$c->id}, Name: {$c->name}, AdminUID: {$c->adminuid}\n";
    }
    
    exit;
}

// 统计每门课程的学生数和作业数
$coursesWithStats = $courses->map(function ($course) {
    // 学生数
    $studentCount = DB::table('categories as c')
        ->join('groupusers as gu', 'c.groupid', '=', 'gu.groupid')
        ->join('groups as g', 'gu.groupid', '=', 'g.id')
        ->join('grouproles as gr', 'g.roleid', '=', 'gr.id')
        ->where('c.id', $course->id)
        ->where('gr.name', 'guided')
        ->distinct('gu.uid')
        ->count();

    // 作业数
    $assignmentCount = DB::table('categories')
        ->where('fid', $course->id)
        ->where('type', 'guided')
        ->where('isenable', 'y')
        ->count();

    $course->studentCount = $studentCount;
    $course->assignmentCount = $assignmentCount;
    $course->startDate = date('Y-m-d', $course->startDate);
    $course->endDate = date('Y-m-d', $course->endDate);

    return $course;
});

echo "课程详情:\n";
echo "----------------------------------------\n";

foreach ($coursesWithStats as $course) {
    echo "\n课程 ID: {$course->id}\n";
    echo "  名称: {$course->courseName}\n";
    echo "  创建者: {$course->creatorName}\n";
    echo "  开始时间: {$course->startDate}\n";
    echo "  结束时间: {$course->endDate}\n";
    echo "  状态: {$course->status}\n";
    echo "  学生数: {$course->studentCount}\n";
    echo "  作业数: {$course->assignmentCount}\n";
    echo "  简介: " . (strlen($course->description) > 50 ? substr($course->description, 0, 50) . '...' : $course->description) . "\n";
}

echo "\n==========================================\n";
echo "测试完成 - 接口应该返回以上数据\n";
echo "==========================================\n";
