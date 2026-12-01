<?php

namespace App\Http\Controllers\Teacher\Courses;

use App\Http\Controllers\ModuleController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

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

        // 修复：查询顶级课程（type='guided'）
        $courses = DB::table('categories as c')
            ->leftJoin('users as creator', 'c.creatoruuid', '=', 'creator.id')
            ->where('c.adminuid', $user->id)
            ->where('c.type', 'guided') // 课程是顶级分类
            ->whereNull('c.fid')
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
            // 修正：准确统计学生数 - 通过课程的直接学生群组
            $studentCount = DB::table('groups as g')
                ->join('groupusers as gu', 'g.id', '=', 'gu.groupid')
                ->where('g.orgid', $course->id) // 群组关联到课程ID
                ->where('g.name', 'LIKE', 'TEST_%课程学生') // 匹配学生群组
                ->where('g.roleid', 182) // 学生角色ID
                ->distinct('gu.uid')
                ->count('gu.uid');

            // 如果上述方法没有结果，尝试通过作业群组统计
            if ($studentCount == 0) {
                $studentCount = DB::table('categories as ass')
                    ->join('groups as g', 'ass.groupid', '=', 'g.id')
                    ->join('groupusers as gu', 'g.id', '=', 'gu.groupid')
                    ->where('ass.fid', $course->id)
                    ->where('ass.type', 'guided')
                    ->where('ass.isenable', 'y')
                    ->where('g.roleid', 182) // 确保是学生角色
                    ->distinct('gu.uid')
                    ->count('gu.uid');
            }

            // 作业数统计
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
            ['courses' => $coursesWithStats]
        )();
    }
}