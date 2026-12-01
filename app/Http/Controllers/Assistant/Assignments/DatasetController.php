<?php

namespace App\Http\Controllers\Assistant\Assignments;

use App\Http\Controllers\ModuleController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

/**
 * 助教作业列表控制器
 * 返回指定课程下需要批改的作业（articles type='homework'）
 */
class DatasetController extends ModuleController
{
    public function __construct()
    {
        parent::__construct(403, '获取助教作业列表');
    }

    public function action(Request $req, $courseId)
    {
        // 获取当前登录用户
        $user = Auth::user();
        if (!$user) {
            return $this->respond_warning(401, '未登录')();
        }

        // 获取课程信息
        $course = DB::table('categories')
            ->where('id', $courseId)
            ->where('type', 'guided')
            ->whereNull('fid')  // 确保是顶级课程
            ->first();

        if (!$course) {
            return $this->respond_warning(404, '课程不存在')();
        }

        // 验证用户是否是该课程的助教
        // 使用命名规则：从学生群组名推断助教群组名
        $studentGroup = DB::table('groups')
            ->where('id', $course->groupid)
            ->first();

        if (!$studentGroup) {
            return $this->respond_warning(404, '课程群组不存在')();
        }

        // 推断助教群组名（将"学生"替换为"助教"）
        $assistantGroupName = str_replace('学生', '助教', $studentGroup->name);
        
        // 查找助教群组并检查用户是否在其中
        $assistantGroup = DB::table('groups')
            ->where('name', $assistantGroupName)
            ->where('roleid', 174)  // audit 角色
            ->first();

        if (!$assistantGroup) {
            return $this->respond_warning(403, '找不到对应的助教群组')();
        }

        $isAssistant = DB::table('groupusers')
            ->where('groupid', $assistantGroup->id)
            ->where('uid', $user->id)
            ->exists();

        if (!$isAssistant) {
            return $this->respond_warning(403, '您不是该课程的助教')();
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
                DB::raw("CASE WHEN assignment.isenable = 'y' THEN 'published' ELSE 'draft' END as status")
            )
            ->orderBy('assignment.rank')
            ->orderBy('assignment.createtime')
            ->get();

        // 统计每个作业的待批改情况
        $assignmentsWithStats = $assignments->map(function ($assignment) {
            // 获取该作业的提交总数（通过 catarticles 关联 articles）
            $submissionCount = DB::table('catarticles as ca')
                ->join('articles as a', 'ca.articleid', '=', 'a.id')
                ->where('ca.categoryid', $assignment->id)
                ->count();

            // 获取待批改的提交数
            $pendingCount = DB::table('catarticles as ca')
                ->join('articles as a', 'ca.articleid', '=', 'a.id')
                ->where('ca.categoryid', $assignment->id)
                ->where('a.status', 'pending')
                ->count();

            // 获取已批改的提交数
            $gradedCount = DB::table('catarticles as ca')
                ->join('articles as a', 'ca.articleid', '=', 'a.id')
                ->where('ca.categoryid', $assignment->id)
                ->whereIn('a.status', ['approved', 'rejected'])
                ->count();

            $assignment->submissionCount = $submissionCount;
            $assignment->pendingCount = $pendingCount;
            $assignment->gradedCount = $gradedCount;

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
