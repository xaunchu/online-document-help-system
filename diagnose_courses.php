<?php
/**
 * 课程数据诊断脚本
 * 运行方式: php artisan tinker < diagnose_courses.php
 */

echo "\n========================================\n";
echo "课程数据诊断\n";
echo "========================================\n\n";

// 1. 检查当前登录用户
echo "1. 检查当前登录用户:\n";
echo "----------------------------\n";
$user = Auth::user();
if ($user) {
    echo "✅ 已登录用户: {$user->realname} (ID: {$user->id})\n";
    $userId = $user->id;
} else {
    echo "❌ 未登录! 请先登录系统\n";
    echo "提示: 在浏览器中登录后，重新运行此脚本\n";
    exit;
}

// 2. 检查群组数据
echo "\n2. 检查群组 (id=200):\n";
echo "----------------------------\n";
$group = DB::table('groups')->where('id', 200)->first();
if ($group) {
    echo "✅ 群组存在\n";
    echo "   - ID: {$group->id}\n";
    echo "   - 名称: {$group->name}\n";
    echo "   - 角色ID: {$group->roleid}\n";
} else {
    echo "❌ 群组不存在! 请执行 quick_test_data.sql\n";
}

// 3. 检查群组角色
echo "\n3. 检查群组角色 (roleid=182):\n";
echo "----------------------------\n";
$role = DB::table('grouproles')->where('id', 182)->first();
if ($role) {
    echo "✅ 角色存在\n";
    echo "   - ID: {$role->id}\n";
    echo "   - Genre: {$role->genre}\n";
    echo "   - Name: {$role->name}\n";
    echo "   - 中文名: {$role->zhname}\n";
} else {
    echo "❌ 角色不存在! 需要插入角色数据\n";
}

// 4. 检查用户是否在群组中
echo "\n4. 检查当前用户是否在群组中:\n";
echo "----------------------------\n";
$membership = DB::table('groupusers')
    ->where('groupid', 200)
    ->where('uid', $userId)
    ->first();
if ($membership) {
    echo "✅ 用户已加入群组\n";
    echo "   - 记录ID: {$membership->id}\n";
} else {
    echo "❌ 用户未加入群组!\n";
    echo "   需要执行: INSERT INTO groupusers (id, groupid, uid) VALUES (1001, 200, {$userId});\n";
}

// 5. 检查课程数据
echo "\n5. 检查课程 (id=1001):\n";
echo "----------------------------\n";
$course = DB::table('categories')->where('id', 1001)->first();
if ($course) {
    echo "✅ 课程存在\n";
    echo "   - ID: {$course->id}\n";
    echo "   - 名称: {$course->name}\n";
    echo "   - 类型: {$course->type}\n";
    echo "   - 群组ID: {$course->groupid}\n";
    echo "   - 父分类: " . ($course->fid ?? 'NULL (顶级)') . "\n";
    echo "   - 启用状态: {$course->isenable}\n";
} else {
    echo "❌ 课程不存在! 请执行 quick_test_data.sql\n";
}

// 6. 检查作业数据
echo "\n6. 检查作业:\n";
echo "----------------------------\n";
$assignments = DB::table('categories')
    ->where('fid', 1001)
    ->where('type', 'guided')
    ->get();
if ($assignments->count() > 0) {
    echo "✅ 找到 {$assignments->count()} 个作业\n";
    foreach ($assignments as $assignment) {
        echo "   - [{$assignment->id}] {$assignment->name}\n";
    }
} else {
    echo "❌ 没有找到作业\n";
}

// 7. 模拟后端查询 - 学生课程列表
echo "\n7. 模拟后端查询 - 学生课程:\n";
echo "----------------------------\n";
try {
    $courses = DB::table('categories as c')
        ->join('groupusers as gu', 'c.groupid', '=', 'gu.groupid')
        ->join('groups as g', 'gu.groupid', '=', 'g.id')
        ->join('grouproles as gr', 'g.roleid', '=', 'gr.id')
        ->join('users as teacher', 'c.adminuid', '=', 'teacher.id')
        ->where('gu.uid', $userId)
        ->where('c.type', 'guided')
        ->where('gr.genre', 'guided')  // 学生角色
        ->where('c.fid', null)  // 顶级课程
        ->select(
            'c.id',
            'c.name as courseName',
            'teacher.realname as teacherName',
            'c.remark as description'
        )
        ->get();
    
    if ($courses->count() > 0) {
        echo "✅ 查询成功! 找到 {$courses->count()} 门课程\n";
        foreach ($courses as $course) {
            echo "   - [{$course->id}] {$course->courseName} (教师: {$course->teacherName})\n";
        }
    } else {
        echo "⚠️ 查询成功，但没有找到课程\n";
        echo "可能的原因:\n";
        echo "   1. 用户未加入课程群组\n";
        echo "   2. 群组角色不是 'guided'\n";
        echo "   3. 课程的 groupid 与用户所在群组不匹配\n";
    }
} catch (Exception $e) {
    echo "❌ 查询失败: {$e->getMessage()}\n";
}

// 8. 检查完整的关联链
echo "\n8. 检查完整的数据关联链:\n";
echo "----------------------------\n";
$chain = DB::table('groupusers as gu')
    ->join('groups as g', 'gu.groupid', '=', 'g.id')
    ->join('grouproles as gr', 'g.roleid', '=', 'gr.id')
    ->leftJoin('categories as c', 'g.id', '=', 'c.groupid')
    ->where('gu.uid', $userId)
    ->select(
        'gu.id as membership_id',
        'g.id as group_id',
        'g.name as group_name',
        'gr.genre as role_genre',
        'gr.name as role_name',
        'c.id as course_id',
        'c.name as course_name',
        'c.type as course_type'
    )
    ->get();

if ($chain->count() > 0) {
    echo "找到 {$chain->count()} 条关联记录:\n\n";
    foreach ($chain as $item) {
        echo "群组: [{$item->group_id}] {$item->group_name}\n";
        echo "  └─ 角色: {$item->role_name} (genre: {$item->role_genre})\n";
        if ($item->course_id) {
            echo "  └─ 课程: [{$item->course_id}] {$item->course_name} (type: {$item->course_type})\n";
        } else {
            echo "  └─ ⚠️ 没有关联的课程 (检查 categories.groupid)\n";
        }
        echo "\n";
    }
} else {
    echo "❌ 用户不在任何群组中\n";
}

// 9. 直接查询用户能看到的所有课程（简化版本）
echo "\n9. 简化查询 - 所有 type='guided' 的课程:\n";
echo "----------------------------\n";
$allGuidedCourses = DB::table('categories')
    ->where('type', 'guided')
    ->where('fid', null)
    ->get(['id', 'name', 'groupid', 'isenable']);
    
if ($allGuidedCourses->count() > 0) {
    echo "数据库中共有 {$allGuidedCourses->count()} 门 guided 课程:\n";
    foreach ($allGuidedCourses as $c) {
        echo "   - [{$c->id}] {$c->name} (groupid: {$c->groupid}, 启用: {$c->isenable})\n";
    }
} else {
    echo "❌ 数据库中没有任何 type='guided' 的课程\n";
}

echo "\n========================================\n";
echo "诊断完成\n";
echo "========================================\n";
