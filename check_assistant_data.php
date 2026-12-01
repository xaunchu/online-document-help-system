<?php

require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();

use Illuminate\Support\Facades\DB;

echo "=== 检查助教群组 ===" . PHP_EOL;
$groups = DB::table('groups')->where('name', 'LIKE', 'TEST_%助教')->get(['id', 'name', 'roleid']);
foreach ($groups as $g) {
    echo "ID: {$g->id}, Name: {$g->name}, RoleID: {$g->roleid}" . PHP_EOL;
}

echo PHP_EOL . "=== 检查课程 ===" . PHP_EOL;
$courses = DB::table('categories')->where('name', 'LIKE', 'TEST_%')->whereNull('fid')->get(['id', 'name', 'groupid']);
foreach ($courses as $c) {
    echo "ID: {$c->id}, Name: {$c->name}, GroupID: {$c->groupid}" . PHP_EOL;
}

echo PHP_EOL . "=== 检查助教群组成员 ===" . PHP_EOL;
$groupIds = $groups->pluck('id')->toArray();
if (!empty($groupIds)) {
    $members = DB::table('groupusers')->whereIn('groupid', $groupIds)->get();
    foreach ($members as $m) {
        echo "GroupID: {$m->groupid}, UID: {$m->uid}" . PHP_EOL;
    }
}

echo PHP_EOL . "=== 检查角色 ===" . PHP_EOL;
$roles = DB::table('grouproles')->where('name', 'audit')->get();
foreach ($roles as $r) {
    echo "ID: {$r->id}, Genre: {$r->genre}, Name: {$r->name}, ZhName: {$r->zhname}" . PHP_EOL;
}

echo PHP_EOL . "=== 模拟助教查询课程 (UID=15750) - 新逻辑 ===" . PHP_EOL;

// 第一步：获取用户所在的所有助教群组
$assistantGroups = DB::table('groupusers as gu')
    ->join('groups as g', 'gu.groupid', '=', 'g.id')
    ->join('grouproles as gr', 'g.roleid', '=', 'gr.id')
    ->where('gu.uid', 15750)
    ->where('gr.name', 'audit')
    ->where('gr.genre', 'general')
    ->select('g.id', 'g.name')
    ->get();

echo "助教群组数量: " . count($assistantGroups) . PHP_EOL;
foreach ($assistantGroups as $ag) {
    echo "助教群组: ID={$ag->id}, Name={$ag->name}" . PHP_EOL;
}

// 第二步：根据助教群组名推断对应的学生群组名
$courses = collect();
foreach ($assistantGroups as $assistantGroup) {
    $studentGroupName = str_replace('助教', '学生', $assistantGroup->name);
    echo PHP_EOL . "推断学生群组名: {$studentGroupName}" . PHP_EOL;
    
    $studentGroup = DB::table('groups')->where('name', $studentGroupName)->first();
    if ($studentGroup) {
        echo "找到学生群组: ID={$studentGroup->id}" . PHP_EOL;
        
        $groupCourses = DB::table('categories as c')
            ->where('c.groupid', $studentGroup->id)
            ->where('c.type', 'guided')
            ->whereNull('c.fid')
            ->select('c.id', 'c.name')
            ->get();
        
        echo "该群组的课程数: " . count($groupCourses) . PHP_EOL;
        foreach ($groupCourses as $gc) {
            echo "  课程: ID={$gc->id}, Name={$gc->name}" . PHP_EOL;
        }
        
        $courses = $courses->merge($groupCourses);
    } else {
        echo "未找到对应的学生群组" . PHP_EOL;
    }
}

echo PHP_EOL . "总课程数（去重前）: " . count($courses) . PHP_EOL;
$courses = $courses->unique('id');
echo "总课程数（去重后）: " . count($courses) . PHP_EOL;
