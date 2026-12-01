<?php

namespace App\Http\Controllers\Teacher\Assignments;

use App\Http\Controllers\ModuleController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

/**
 * 教师作业详情控制器
 * 查看指定作业的提交详情，包括已提交和未提交学生信息
 */
class DetailController extends ModuleController
{
    public function __construct()
    {
        parent::__construct(403, '获取作业详情');
    }

    public function action(Request $req, $assignmentId)
    {
        // 获取当前登录用户
        $user = Auth::user();
        if (!$user) {
            return $this->respond_warning(401, '未登录')();
        }

        // 验证作业是否存在
        $assignment = DB::table('categories')
            ->where('id', $assignmentId)
            ->where('type', 'guided')
            ->first();

        if (!$assignment) {
            return $this->respond_warning(404, '作业不存在')();
        }

        // 获取作业所属的课程信息
        $course = DB::table('categories')
            ->where('id', $assignment->fid)
            ->where('type', 'guided')
            ->first();

        if (!$course) {
            return $this->respond_warning(404, '课程不存在')();
        }

        // 验证用户是否是该课程的管理员
        if ($course->adminuid != $user->id) {
            return $this->respond_warning(403, '您不是该课程的管理员')();
        }

        // 获取作业的基本信息
        $assignmentInfo = [
            'id' => $assignment->id,
            'name' => $assignment->name,
            'description' => $assignment->remark,
            'createdAt' => date('Y-m-d H:i:s', $assignment->createtime),
            'dueDate' => date('Y-m-d H:i:s', $assignment->modifytime),
            'courseId' => $course->id,
            'courseName' => $course->name
        ];

        // 获取该作业所属的学生群组
        $groupId = $assignment->groupid;
        if (!$groupId) {
            return $this->respond_warning(404, '作业未关联学生群组')();
        }

        // 获取该群组的所有学生
        $allStudents = DB::table('groupusers')
            ->join('users', 'groupusers.uid', '=', 'users.id')
            ->where('groupusers.groupid', $groupId)
            ->select(
                'users.id as studentId',
                'users.realname as studentName', 
                'users.name as studentAccount',
                'users.uuid as studentNumber'
            )
            ->get()
            ->keyBy('studentId'); // 按学生ID建立索引

        // 获取已提交作业的学生信息
        $submittedStudents = DB::table('catarticles')
            ->join('articles', 'catarticles.articleid', '=', 'articles.id')
            ->join('users', 'articles.creatoruuid', '=', 'users.id')
            ->leftJoin('artaudits', function($join) {
                $join->on('articles.id', '=', 'artaudits.articleid')
                     ->whereRaw('artaudits.id = (SELECT MAX(id) FROM artaudits WHERE articleid = articles.id)');
            })
            ->where('catarticles.categoryid', $assignmentId)
            ->select(
                'users.id as studentId',
                'users.realname as studentName',
                'users.name as studentAccount', 
                'users.uuid as studentNumber',
                'articles.id as articleId',
                'articles.title as submissionTitle',
                'articles.content as submissionContent',
                'articles.status as submissionStatus',
                'artaudits.content as teacherComment',
                'artaudits.point as score',
                'artaudits.createtime as gradedAt',
                'articles.createtime as submittedAt'
            )
            ->orderBy('articles.createtime', 'desc')
            ->get();

        // 构建已提交学生ID列表
        $submittedStudentIds = $submittedStudents->pluck('studentId')->toArray();

        // 计算未提交的学生
        $notSubmittedStudents = $allStudents->reject(function ($student) use ($submittedStudentIds) {
            return in_array($student->studentId, $submittedStudentIds);
        })->values();

        // 格式化已提交学生的数据
        $formattedSubmitted = $submittedStudents->map(function ($student) {
            return [
                'studentId' => $student->studentId,
                'studentName' => $student->studentName,
                'studentAccount' => $student->studentAccount,
                'studentNumber' => $student->studentNumber,
                'articleId' => $student->articleId,
                'submissionTitle' => $student->submissionTitle,
                'submissionContent' => $student->submissionContent,
                'submissionStatus' => $this->getStatusText($student->submissionStatus),
                'teacherComment' => $student->teacherComment ?? '暂无评语',
                'score' => $student->score ?? '未评分',
                'gradedAt' => $student->gradedAt ? date('Y-m-d H:i:s', $student->gradedAt) : '未批改',
                'submittedAt' => date('Y-m-d H:i:s', $student->submittedAt)
            ];
        });

        // 格式化未提交学生的数据
        $formattedNotSubmitted = $notSubmittedStudents->map(function ($student) {
            return [
                'studentId' => $student->studentId,
                'studentName' => $student->studentName,
                'studentAccount' => $student->studentAccount,
                'studentNumber' => $student->studentNumber
            ];
        });

        // 统计信息
        $stats = [
            'totalStudents' => $allStudents->count(),
            'submittedCount' => $formattedSubmitted->count(),
            'notSubmittedCount' => $formattedNotSubmitted->count(),
            'gradedCount' => $formattedSubmitted->where('score', '!=', '未评分')->count(),
            'pendingGradingCount' => $formattedSubmitted->where('score', '=', '未评分')->count()
        ];

        return $this->respond_success(
            200,
            '获取作业详情成功',
            [
                'assignment' => $assignmentInfo,
                'statistics' => $stats,
                'submittedStudents' => $formattedSubmitted,
                'notSubmittedStudents' => $formattedNotSubmitted
            ]
        )();
    }

    /**
     * 获取状态文本描述
     */
    private function getStatusText($status)
    {
        $statusMap = [
            'editing' => '编辑中',
            'applied' => '已提交',
            'rejected' => '被拒绝', 
            'reediting' => '需修改',
            'confirmed' => '已通过'
        ];
        
        return $statusMap[$status] ?? $status;
    }
}