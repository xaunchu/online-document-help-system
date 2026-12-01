<?php

namespace App\Http\Controllers\Debug;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Auth;

class UserPermissionsController extends Controller
{
    /**
     * 获取当前用户的所有权限信息
     * 用于调试和了解用户在课程系统中的身份
     */
    public function index(Request $req)
    {
        // 使用 Laravel Auth facade 获取当前登录用户
        if (!Auth::check()) {
            return response()->json([
                'msgid' => 401,
                'msg' => '未登录',
                'type' => 'warning',
                'data' => null
            ]);
        }
        
        $userId = Auth::id();

        // 1. 获取用户基本信息 (只选择确定存在的字段)
        $userInfo = DB::table('users')
            ->where('id', $userId)
            ->select('id', 'realname')
            ->first();
        
        // 添加用户ID信息
        if ($userInfo) {
            $userInfo->email = null; // users表可能没有email字段
        }

        // 2. 获取用户所属的所有群体
        $groups = DB::table('groupusers as gu')
            ->join('groups as g', 'gu.groupid', '=', 'g.id')
            ->where('gu.uid', $userId)
            ->select('g.id', 'g.name')
            ->get();

        // 3. 获取用户在每个群体中的角色
        // groups.roleid -> grouproles.id
        $roles = [];
        foreach ($groups as $group) {
            $groupRole = DB::table('grouproles as gr')
                ->where('gr.id', '=', DB::table('groups')->where('id', $group->id)->value('roleid'))
                ->select('gr.id', 'gr.name', 'gr.zhname', 'gr.genre')
                ->first();

            $roles[$group->id] = [
                'group_id' => $group->id,
                'group_name' => $group->name,
                'role' => $groupRole
            ];
        }

        // 4. 获取用户可以访问的所有课程及其身份
        // 学生课程: grouproles.name = 'guided'
        $coursesAsStudent = DB::table('categories as c')
            ->join('groupusers as gu', 'c.groupid', '=', 'gu.groupid')
            ->join('groups as g', 'gu.groupid', '=', 'g.id')
            ->join('grouproles as gr', 'g.roleid', '=', 'gr.id')
            ->where('gu.uid', $userId)
            ->where('c.type', 'guided')
            ->whereNull('c.fid')
            ->where('c.isenable', 'y')
            ->where('gr.name', '=', 'guided')
            ->select(
                'c.id as course_id',
                'c.name as course_name',
                DB::raw("'student' as role"),
                'g.name as group_name',
                'gr.zhname as role_name'
            )
            ->get();

        // 教师课程: grouproles.genre = 'admin'
        $coursesAsTeacher = DB::table('categories as c')
            ->join('groupusers as gu', 'c.groupid', '=', 'gu.groupid')
            ->join('groups as g', 'gu.groupid', '=', 'g.id')
            ->join('grouproles as gr', 'g.roleid', '=', 'gr.id')
            ->where('gu.uid', $userId)
            ->where('c.type', 'guided')
            ->whereNull('c.fid')
            ->where('c.isenable', 'y')
            ->where('gr.genre', '=', 'admin')
            ->select(
                'c.id as course_id',
                'c.name as course_name',
                DB::raw("'teacher' as role"),
                'g.name as group_name',
                'gr.zhname as role_name'
            )
            ->get();

        // 助教课程: grouproles.name = 'audit'
        $coursesAsAssistant = DB::table('categories as c')
            ->join('groupusers as gu', 'c.groupid', '=', 'gu.groupid')
            ->join('groups as g', 'gu.groupid', '=', 'g.id')
            ->join('grouproles as gr', 'g.roleid', '=', 'gr.id')
            ->where('gu.uid', $userId)
            ->where('c.type', 'guided')
            ->whereNull('c.fid')
            ->where('c.isenable', 'y')
            ->where('gr.name', '=', 'audit')
            ->select(
                'c.id as course_id',
                'c.name as course_name',
                DB::raw("'assistant' as role"),
                'g.name as group_name',
                'gr.zhname as role_name'
            )
            ->get();

        // 5. 汇总所有课程权限
        $allCourses = collect($coursesAsStudent)
            ->merge($coursesAsTeacher)
            ->merge($coursesAsAssistant)
            ->groupBy('course_id')
            ->map(function ($courses) {
                $course = $courses->first();
                return [
                    'course_id' => $course->course_id,
                    'course_name' => $course->course_name,
                    'roles' => $courses->pluck('role')->unique()->values()->toArray(),
                    'role_names' => $courses->pluck('role_name')->unique()->values()->toArray()
                ];
            })
            ->values();

        // 6. 统计信息
        $summary = [
            'total_groups' => $groups->count(),
            'total_courses' => $allCourses->count(),
            'student_courses' => $coursesAsStudent->count(),
            'teacher_courses' => $coursesAsTeacher->count(),
            'assistant_courses' => $coursesAsAssistant->count(),
            'available_roles' => []
        ];

        // 确定用户拥有的角色类型
        if ($coursesAsStudent->count() > 0) {
            $summary['available_roles'][] = 'student';
        }
        if ($coursesAsTeacher->count() > 0) {
            $summary['available_roles'][] = 'teacher';
        }
        if ($coursesAsAssistant->count() > 0) {
            $summary['available_roles'][] = 'assistant';
        }

        // 写入调试日志，帮助排查当前用户的权限与身份
        Log::info('debug:user-permissions', [
            'user_id' => $userId,
            'user' => $userInfo,
            'summary' => $summary,
            'groups' => $groups,
            'roles' => array_values($roles),
            'courses' => $allCourses
        ]);

        return response()->json([
            'msgid' => 200,
            'msg' => '获取用户权限信息成功',
            'type' => 'success',
            'data' => [
                'user' => $userInfo,
                'summary' => $summary,
                'groups' => $groups,
                'roles' => array_values($roles),
                'courses' => $allCourses,
                'courses_by_role' => [
                    'student' => $coursesAsStudent,
                    'teacher' => $coursesAsTeacher,
                    'assistant' => $coursesAsAssistant
                ]
            ]
        ]);
    }
}
