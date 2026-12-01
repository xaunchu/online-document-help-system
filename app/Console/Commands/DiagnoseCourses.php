<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class DiagnoseCourses extends Command
{
    protected $signature = 'diagnose:courses {userId? : 用户ID，不提供则显示所有数据}';
    protected $description = '诊断课程数据和权限问题';

    public function handle()
    {
        $userId = $this->argument('userId');
        
        $this->info("\n========================================");
        $this->info("课程数据诊断");
        $this->info("========================================\n");

        // 1. 检查用户
        if ($userId) {
            $this->info("1. 检查用户 (ID: {$userId}):");
            $this->line("----------------------------");
            $user = DB::table('users')->where('id', $userId)->first();
            if ($user) {
                $this->info("✅ 用户存在: {$user->realname} ({$user->name})");
            } else {
                $this->error("❌ 用户不存在!");
                return;
            }
        } else {
            $this->warn("未指定用户ID，显示所有数据概览");
            $userId = null;
        }

        // 2. 检查群组
        $this->info("\n2. 检查群组 (id=200):");
        $this->line("----------------------------");
        $group = DB::table('groups')->where('id', 200)->first();
        if ($group) {
            $this->info("✅ 群组存在");
            $this->line("   - ID: {$group->id}");
            $this->line("   - 名称: {$group->name}");
            $this->line("   - 角色ID: {$group->roleid}");
        } else {
            $this->error("❌ 群组不存在! 请执行 quick_test_data.sql");
        }

        // 3. 检查角色
        $this->info("\n3. 检查群组角色 (roleid=182):");
        $this->line("----------------------------");
        $role = DB::table('grouproles')->where('id', 182)->first();
        if ($role) {
            $this->info("✅ 角色存在");
            $this->line("   - ID: {$role->id}");
            $this->line("   - Genre: {$role->genre}");
            $this->line("   - Name: {$role->name}");
            $this->line("   - 中文名: " . ($role->zhname ?? 'N/A'));
        } else {
            $this->error("❌ 角色不存在!");
        }

        // 4. 检查群组成员
        if ($userId) {
            $this->info("\n4. 检查用户是否在群组中:");
            $this->line("----------------------------");
            $membership = DB::table('groupusers')
                ->where('groupid', 200)
                ->where('uid', $userId)
                ->first();
            if ($membership) {
                $this->info("✅ 用户已加入群组");
                $this->line("   - 记录ID: {$membership->id}");
            } else {
                $this->error("❌ 用户未加入群组!");
                $this->warn("   需要执行: INSERT INTO groupusers (id, groupid, uid) VALUES (1001, 200, {$userId});");
            }
        } else {
            $this->info("\n4. 群组成员列表:");
            $this->line("----------------------------");
            $members = DB::table('groupusers as gu')
                ->join('users as u', 'gu.uid', '=', 'u.id')
                ->where('gu.groupid', 200)
                ->select('gu.id', 'gu.uid', 'u.realname', 'u.name')
                ->get();
            if ($members->count() > 0) {
                $this->info("找到 {$members->count()} 个成员:");
                foreach ($members as $m) {
                    $this->line("   - [{$m->uid}] {$m->realname} ({$m->name})");
                }
            } else {
                $this->warn("群组中没有成员");
            }
        }

        // 5. 检查课程
        $this->info("\n5. 检查课程 (id=1001):");
        $this->line("----------------------------");
        $course = DB::table('categories')->where('id', 1001)->first();
        if ($course) {
            $this->info("✅ 课程存在");
            $this->line("   - ID: {$course->id}");
            $this->line("   - 名称: {$course->name}");
            $this->line("   - 类型: {$course->type}");
            $this->line("   - 群组ID: " . ($course->groupid ?? 'NULL'));
            $this->line("   - 父分类: " . ($course->fid ?? 'NULL (顶级)'));
            $this->line("   - 启用状态: {$course->isenable}");
        } else {
            $this->error("❌ 课程不存在! 请执行 quick_test_data.sql");
        }

        // 6. 检查作业
        $this->info("\n6. 检查作业:");
        $this->line("----------------------------");
        $assignments = DB::table('categories')
            ->where('fid', 1001)
            ->where('type', 'guided')
            ->get();
        if ($assignments->count() > 0) {
            $this->info("✅ 找到 {$assignments->count()} 个作业");
            foreach ($assignments as $assignment) {
                $this->line("   - [{$assignment->id}] {$assignment->name}");
            }
        } else {
            $this->warn("❌ 没有找到作业");
        }

        // 7. 模拟查询
        if ($userId) {
            $this->info("\n7. 模拟后端查询 - 学生课程:");
            $this->line("----------------------------");
            try {
                $courses = DB::table('categories as c')
                    ->join('groupusers as gu', 'c.groupid', '=', 'gu.groupid')
                    ->join('groups as g', 'gu.groupid', '=', 'g.id')
                    ->join('grouproles as gr', 'g.roleid', '=', 'gr.id')
                    ->leftJoin('users as teacher', 'c.adminuid', '=', 'teacher.id')
                    ->where('gu.uid', $userId)
                    ->where('c.type', 'guided')
                    ->where('gr.name', 'guided')  // 修复: 应该是 gr.name 而不是 gr.genre
                    ->whereNull('c.fid')
                    ->select(
                        'c.id',
                        'c.name as courseName',
                        'teacher.realname as teacherName',
                        'c.remark as description'
                    )
                    ->get();
                
                if ($courses->count() > 0) {
                    $this->info("✅ 查询成功! 找到 {$courses->count()} 门课程");
                    foreach ($courses as $course) {
                        $this->line("   - [{$course->id}] {$course->courseName} (教师: {$course->teacherName})");
                    }
                } else {
                    $this->warn("⚠️ 查询成功，但没有找到课程");
                    $this->line("可能的原因:");
                    $this->line("   1. 用户未加入课程群组");
                    $this->line("   2. 群组角色不是 'guided'");
                    $this->line("   3. 课程的 groupid 与用户所在群组不匹配");
                }
            } catch (\Exception $e) {
                $this->error("❌ 查询失败: {$e->getMessage()}");
            }
        }

        // 8. 关联链
        if ($userId) {
            $this->info("\n8. 数据关联链:");
            $this->line("----------------------------");
            $chain = DB::table('groupusers as gu')
                ->join('groups as g', 'gu.groupid', '=', 'g.id')
                ->join('grouproles as gr', 'g.roleid', '=', 'gr.id')
                ->leftJoin('categories as c', function($join) {
                    $join->on('g.id', '=', 'c.groupid')
                         ->where('c.type', '=', 'guided')
                         ->whereNull('c.fid');
                })
                ->where('gu.uid', $userId)
                ->select(
                    'g.id as group_id',
                    'g.name as group_name',
                    'gr.genre as role_genre',
                    'gr.name as role_name',
                    'c.id as course_id',
                    'c.name as course_name'
                )
                ->get();

            if ($chain->count() > 0) {
                $this->line("找到 {$chain->count()} 条关联记录:\n");
                foreach ($chain as $item) {
                    $this->line("群组: [{$item->group_id}] {$item->group_name}");
                    $this->line("  └─ 角色: {$item->role_name} (genre: {$item->role_genre})");
                    if ($item->course_id) {
                        $this->line("  └─ 课程: [{$item->course_id}] {$item->course_name}");
                    } else {
                        $this->warn("  └─ ⚠️ 没有关联的课程");
                    }
                    $this->line("");
                }
            } else {
                $this->error("❌ 用户不在任何群组中");
            }
        }

        // 9. 所有课程
        $this->info("\n9. 所有 type='guided' 的课程:");
        $this->line("----------------------------");
        $allCourses = DB::table('categories')
            ->where('type', 'guided')
            ->whereNull('fid')
            ->get(['id', 'name', 'groupid', 'isenable']);
            
        if ($allCourses->count() > 0) {
            $this->line("数据库中共有 {$allCourses->count()} 门课程:");
            foreach ($allCourses as $c) {
                $this->line("   - [{$c->id}] {$c->name} (groupid: " . ($c->groupid ?? 'NULL') . ", 启用: {$c->isenable})");
            }
        } else {
            $this->error("❌ 数据库中没有任何 type='guided' 的课程");
        }

        $this->info("\n========================================");
        $this->info("诊断完成");
        $this->info("========================================\n");
    }
}
