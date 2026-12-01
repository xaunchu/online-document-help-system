<?php

require __DIR__ . '/vendor/autoload.php';

$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use Illuminate\Support\Facades\DB;

echo "==========================================\n";
echo "检查用户 15750 的权限和角色\n";
echo "==========================================\n\n";

$userId = 15750;

// 1. 检查用户的所有群组和角色
$userGroups = DB::table('groupusers as gu')
    ->join('groups as g', 'gu.groupid', '=', 'g.id')
    ->join('grouproles as gr', 'g.roleid', '=', 'gr.id')
    ->where('gu.uid', $userId)
    ->select('g.id as group_id', 'g.name as group_name', 'gr.id as role_id', 'gr.name as role_name', 'gr.zhname as role_zhname', 'gr.genre')
    ->get();

echo "用户 15750 的群组和角色:\n";
echo "总共 {$userGroups->count()} 个群组\n\n";

$hasGuider = false;
$hasAudit = false;
$hasGuided = false;

foreach ($userGroups as $group) {
    echo "群组: {$group->group_name} (ID: {$group->group_id})\n";
    echo "  角色: {$group->role_zhname} ({$group->role_name})\n";
    echo "  类型: {$group->genre}\n";
    echo "  角色ID: {$group->role_id}\n\n";
    
    // 检查权限
    if ($group->role_name === 'guider') {
        $hasGuider = true;
    }
    if ($group->role_name === 'audit') {
        $hasAudit = true;
    }
    if ($group->role_name === 'guided') {
        $hasGuided = true;
    }
}

echo "==========================================\n";
echo "权限判断结果:\n";
echo "==========================================\n\n";

echo "canCreateGuidedCategory (教师权限): " . ($hasGuider ? "✓ 有" : "✗ 无") . "\n";
echo "  - 需要角色: guider\n";
echo "  - 前端会使用: /teacher/courses\n\n";

echo "canAuditArticle (助教权限): " . ($hasAudit ? "✓ 有" : "✗ 无") . "\n";
echo "  - 需要角色: audit\n";
echo "  - 前端会使用: /assistant/courses\n\n";

echo "isGuidedMember (学生权限): " . ($hasGuided ? "✓ 有" : "✗ 无") . "\n";
echo "  - 需要角色: guided\n";
echo "  - 前端会使用: /student/courses\n\n";

echo "==========================================\n";
echo "前端逻辑分析:\n";
echo "==========================================\n\n";

echo "LayoutCourses.js 的 getApiPath() 方法会按以下优先级选择:\n";
echo "1. 如果有 canCreateGuidedCategory → /teacher/courses\n";
echo "2. 否则如果有 canAuditArticle → /assistant/courses\n";
echo "3. 否则如果有 isGuidedMember → /student/courses\n";
echo "4. 默认 → /student/courses\n\n";

if ($hasGuider) {
    echo "✓ 用户 15750 有 guider 角色\n";
    echo "✓ 应该调用 /teacher/courses 接口\n";
} else {
    echo "✗ 用户 15750 没有 guider 角色\n";
    echo "✗ 不会调用 /teacher/courses 接口\n";
    echo "\n⚠️  这就是为什么看不到课程的原因！\n";
}

echo "\n==========================================\n";
echo "解决方案:\n";
echo "==========================================\n\n";

if (!$hasGuider) {
    echo "用户 15750 需要加入一个 roleid=181 (guider/约稿助手) 的群组。\n";
    echo "\n可以通过以下SQL添加:\n";
    echo "-- 找一个 guider 类型的群组\n";
    echo "SELECT id, name FROM `groups` WHERE roleid IN (SELECT id FROM grouproles WHERE name='guider') LIMIT 1;\n";
    echo "\n-- 或者创建课程时，系统会自动给 adminuid 分配权限\n";
}

echo "\n==========================================\n";
echo "检查完成\n";
echo "==========================================\n";
