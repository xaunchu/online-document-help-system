<?php

namespace App\Http\Controllers\Teacher\Courses;

use App\Http\Controllers\ModuleController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

/**
 * 教师课程列表控制器
 * 返回教师管理的所有课程
 */
class DatasetController extends ModuleController
{
    public function __construct()
    {
        parent::__construct(501, '获取教师课程列表');
    }

    public function action(Request $req)
    {
        $user = Auth::user();
        if (!$user) {
            return $this->respond_warning(401, '未登录')();
        }

        // 查询教师创建/管理的课程
        $courses = DB::table('categories as c')
            ->leftJoin('users as creator', 'c.creatoruuid', '=', 'creator.id')
            ->where('c.adminuid', $user->id)  // 教师是管理员
            ->where('c.type', 'guided')
            ->whereNull('c.fid')  // 只查询顶级课程
            ->where('c.isenable', 'y')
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

            // 作业数（作业是 categories 表中 fid=课程ID 的子分类）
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

        return $this->respond_success(
            200,
            '获取教师课程列表成功',
            [
                'courses' => $coursesWithStats
            ]
        )();
    }
}
