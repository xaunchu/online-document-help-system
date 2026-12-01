<?php

namespace App\Http\Controllers\Assistant\Courses;

use App\Http\Controllers\ModuleController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

/**
 * 助教课程列表控制器
 * 返回助教负责的所有课程
 */
class DatasetController extends ModuleController
{
    public function __construct()
    {
        parent::__construct(601, '获取助教课程列表');
    }

    public function action(Request $req)
    {
        $user = Auth::user();
        if (!$user) {
            return $this->respond_warning(401, '未登录')();
        }

        // 查询助教参与的课程
        // 逻辑：助教在助教群组中,课程的groupid指向学生群组
        // 通过命名规则关联：学生群组名包含"学生",对应的助教群组名将"学生"替换为"助教"
        
        // 第一步：获取用户所在的所有助教群组
        $assistantGroups = DB::table('groupusers as gu')
            ->join('groups as g', 'gu.groupid', '=', 'g.id')
            ->join('grouproles as gr', 'g.roleid', '=', 'gr.id')
            ->where('gu.uid', $user->id)
            ->where('gr.name', 'audit')  // 助教角色
            ->where('gr.genre', 'general')
            ->select('g.id', 'g.name')
            ->get();

        if ($assistantGroups->isEmpty()) {
            return $this->respond_success(200, '获取助教课程列表成功', ['courses' => []])();
        }

        // 第二步：根据助教群组名推断对应的学生群组名,并查询课程
        $courses = collect();
        
        foreach ($assistantGroups as $assistantGroup) {
            // 推断学生群组名（将"助教"替换为"学生"）
            $studentGroupName = str_replace('助教', '学生', $assistantGroup->name);
            
            // 查找对应的学生群组
            $studentGroup = DB::table('groups')
                ->where('name', $studentGroupName)
                ->first();
            
            if (!$studentGroup) {
                continue;
            }
            
            // 查询该学生群组关联的课程
            $groupCourses = DB::table('categories as c')
                ->join('users as teacher', 'c.adminuid', '=', 'teacher.id')
                ->where('c.groupid', $studentGroup->id)
                ->where('c.type', 'guided')
                ->whereNull('c.fid')  // 只查询顶级课程
                ->select(
                    'c.id',
                    'c.name as courseName',
                    'teacher.realname as teacherName',
                    'c.createtime as startDate',
                    'c.modifytime as endDate',
                    DB::raw("CASE WHEN c.isenable = 'y' THEN 'active' ELSE 'ended' END as status"),
                    'c.remark as description'
                )
                ->get();
            
            $courses = $courses->merge($groupCourses);
        }
        
        // 去重并排序
        $courses = $courses->unique('id')->sortByDesc('endDate')->values();

        // 统计待批改作业数
        $coursesWithStats = $courses->map(function ($course) use ($user) {
            // 该课程下的总作业数（作业是 categories 表中的子分类）
            $assignmentCount = DB::table('categories')
                ->where('fid', $course->id)
                ->where('type', 'guided')
                ->where('isenable', 'y')
                ->count();

            // 待批改作业数（已提交但未批改的文章）
            $pendingCount = DB::table('categories as assignment')
                ->join('catarticles', 'assignment.id', '=', 'catarticles.categoryid')
                ->join('articles as a', 'catarticles.articleid', '=', 'a.id')
                ->leftJoin('artaudits as aa', function($join) {
                    $join->on('a.id', '=', 'aa.articleid')
                         ->where('aa.status', '=', 'confirmed');
                })
                ->where('assignment.fid', $course->id)
                ->where('assignment.type', 'guided')
                ->where('a.status', 'applied')  // 已提交待审核
                ->whereNull('aa.id')  // 没有审核记录
                ->count();

            $course->assignmentCount = $assignmentCount;
            $course->pendingGradingCount = $pendingCount;
            $course->startDate = date('Y-m-d', $course->startDate);
            $course->endDate = date('Y-m-d', $course->endDate);

            return $course;
        });

        return $this->respond_success(
            200,
            '获取助教课程列表成功',
            [
                'courses' => $coursesWithStats
            ]
        )();
    }
}
