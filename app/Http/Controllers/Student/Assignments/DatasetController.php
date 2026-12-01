<?php

namespace App\Http\Controllers\Student\Assignments;

use App\Http\Controllers\ModuleController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class DatasetController extends ModuleController
{
    public function __construct()
    {
        parent::__construct(408, '学生作业列表');
    }

    /**
     * 获取学生某课程的作业列表
     */
    public function action(Request $req, $courseId)
    {
        // 获取当前登录用户
        $user = Auth::user();
        if (!$user) {
            return $this->respond_warning(401, '未登录')();
        }

        // 验证课程是否存在
        $course = DB::table('categories')
            ->where('id', $courseId)
            ->where('type', 'guided')
            ->whereNull('fid')  // 课程是顶级分类
            ->where('isenable', 'y')
            ->first();

        if (!$course) {
            return $this->respond_warning(404, '课程不存在')();
        }

        // 验证学生是否在该课程的学生群组中
        $isStudent = DB::table('groupusers')
            ->where('groupid', $course->groupid)
            ->where('uid', $user->id)
            ->exists();

        if (!$isStudent) {
            return $this->respond_warning(403, '您不是该课程的学生')();
        }

        // 查询该课程的所有作业
        $assignments = DB::table('categories')
            ->where('fid', $courseId)
            ->where('type', 'guided')
            ->where('isenable', 'y')
            ->orderBy('rank')
            ->orderBy('createtime', 'desc')
            ->get();

        // 格式化作业数据
        $formattedAssignments = $assignments->map(function ($assignment) use ($user) {
            // 查询该学生对该作业的提交情况
            $submission = DB::table('articles as a')
                ->join('catarticles as ca', 'a.id', '=', 'ca.articleid')
                ->where('ca.categoryid', $assignment->id)
                ->where('a.adminuid', $user->id)
                ->select('a.id', 'a.status', 'a.createtime', 'a.modifytime')
                ->first();

            // 查询最新的批改记录
            $latestAudit = null;
            if ($submission) {
                $latestAudit = DB::table('artaudits')
                    ->where('articleid', $submission->id)
                    ->orderBy('createtime', 'desc')
                    ->first();
            }

            return [
                'id' => $assignment->id,
                'title' => $assignment->name,
                'description' => $assignment->remark,
                'dueDate' => date('Y-m-d H:i:s', $assignment->modifytime),
                'createdAt' => date('Y-m-d H:i:s', $assignment->createtime),
                'status' => $submission ? 'submitted' : 'not_submitted',
                'submissionInfo' => $submission ? [
                    'articleId' => $submission->id,
                    'submittedAt' => date('Y-m-d H:i:s', $submission->createtime),
                    'lastModifiedAt' => date('Y-m-d H:i:s', $submission->modifytime),
                    'articleStatus' => $submission->status,
                ] : null,
                'gradingInfo' => $latestAudit ? [
                    'score' => $latestAudit->point,
                    'comment' => $latestAudit->content,
                    'gradedAt' => date('Y-m-d H:i:s', $latestAudit->createtime),
                ] : null,
            ];
        });

        return $this->respond_success(
            200,
            '成功获取作业列表',
            ['assignments' => $formattedAssignments]
        )();
    }
}