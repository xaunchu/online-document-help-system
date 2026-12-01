<?php

namespace App\Http\Controllers\Teacher\Assignments;

use App\Http\Controllers\ModuleController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

/**
 * 教师作业列表控制器
 * 返回指定课程下的所有作业（articles type='homework'）
 */
class DatasetController extends ModuleController
{
    public function __construct()
    {
        parent::__construct(402, '获取教师作业列表');
    }

    public function action(Request $req, $courseId)
    {
        // 获取当前登录用户
        $user = Auth::user();
        if (!$user) {
            return $this->respond_warning(401, '未登录')();
        }

        // 验证用户是否是该课程的管理员
        $course = DB::table('categories')
            ->where('id', $courseId)
            ->where('type', 'guided')
            ->where('adminuid', $user->id)
            ->first();

        if (!$course) {
            return $this->respond_warning(403, '您不是该课程的管理员')();
        }

        // 查询该课程下的所有作业（作业是 categories 表中 fid=课程ID 的子分类）
        $assignments = DB::table('categories as assignment')
            ->leftJoin('users as creator', 'assignment.creatoruuid', '=', 'creator.id')
            ->where('assignment.fid', $courseId)
            ->where('assignment.type', 'guided')
            ->select(
                'assignment.id',
                'assignment.name as assignmentName',
                'assignment.remark as description',
                'creator.realname as createdBy',
                'assignment.createtime as dueDate',
                'assignment.modifytime as updatedAt',
                'assignment.groupid',
                DB::raw("CASE WHEN assignment.isenable = 'y' THEN 'published' ELSE 'draft' END as status")
            )
            ->orderBy('assignment.rank')
            ->orderBy('assignment.createtime')
            ->get();

        // 统计每个作业的提交情况
        $assignmentsWithStats = $assignments->map(function ($assignment) {
            // 获取该作业分类下的文章提交总数
            $submissionCount = DB::table('catarticles')
                ->join('articles', 'catarticles.articleid', '=', 'articles.id')
                ->where('catarticles.categoryid', $assignment->id)
                ->whereIn('articles.status', ['applied', 'confirmed', 'reediting'])
                ->count();

            // 获取已批改的提交数
            $gradedCount = DB::table('catarticles')
                ->join('articles', 'catarticles.articleid', '=', 'articles.id')
                ->where('catarticles.categoryid', $assignment->id)
                ->where('articles.status', 'confirmed')
                ->count();
            // 获取学生总数 - 通过作业关联的群组统计
            $totalStudents = DB::table('groupusers')
                ->where('groupid', $assignment->groupid)
                ->count();

            $assignment->submissionCount = $submissionCount;
            $assignment->gradedCount = $gradedCount;
            $assignment->pendingCount = $submissionCount - $gradedCount;
            $assignment->totalStudents = $totalStudents; // 添加学生总数

            // 格式化日期
            $assignment->dueDate = date('Y-m-d H:i', $assignment->dueDate);
            $assignment->updatedAt = date('Y-m-d H:i', $assignment->updatedAt);

            return $assignment;
        });

        return $this->respond_success(
            200,
            '获取作业列表成功',
            [
                'assignments' => $assignmentsWithStats,
                'courseName' => $course->name
            ]
        )();
    }
}
