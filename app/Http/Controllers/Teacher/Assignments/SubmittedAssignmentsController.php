<?php

namespace App\Http\Controllers\Teacher\Assignments;

use App\Http\Controllers\ModuleController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

/**
 * 教师/助教查看已提交作业控制器
 * 查看指定作业下所有已提交的作业（无论状态）
 */
class SubmittedAssignmentsController extends ModuleController
{
    public function __construct()
    {
        parent::__construct(404, '获取已提交作业列表');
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

        // 验证用户权限（教师或助教）
        $hasPermission = $this->checkUserPermission($user->id, $course->id);
        if (!$hasPermission) {
            return $this->respond_warning(403, '您没有权限查看此作业的提交情况')();
        }

        // 获取所有已提交的作业（无论状态）
        $submittedAssignments = DB::table('catarticles')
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
                'articles.createtime as submittedAt',
                'articles.modifytime as lastModifiedAt',
                'artaudits.content as latestComment',
                'artaudits.point as latestScore',
                'artaudits.createtime as lastGradedAt',
                DB::raw('(SELECT COUNT(*) FROM artaudits WHERE articleid = articles.id) as auditCount')
            )
            ->orderBy('articles.createtime', 'desc')
            ->get();

        // 格式化返回数据
        $formattedAssignments = $submittedAssignments->map(function ($assignment) {
            return [
                'studentInfo' => [
                    'studentId' => $assignment->studentId,
                    'studentName' => $assignment->studentName,
                    'studentAccount' => $assignment->studentAccount,
                    'studentNumber' => $assignment->studentNumber,
                ],
                'submissionInfo' => [
                    'articleId' => $assignment->articleId,
                    'submissionTitle' => $assignment->submissionTitle,
                    'submissionContent' => $assignment->submissionContent,
                    'submissionStatus' => $this->getStatusText($assignment->submissionStatus),
                    'submittedAt' => date('Y-m-d H:i:s', $assignment->submittedAt),
                    'lastModifiedAt' => date('Y-m-d H:i:s', $assignment->lastModifiedAt),
                ],
                'gradingInfo' => [
                    'latestComment' => $assignment->latestComment ?? '暂无评语',
                    'latestScore' => $assignment->latestScore ?? '未评分',
                    'lastGradedAt' => $assignment->lastGradedAt ? date('Y-m-d H:i:s', $assignment->lastGradedAt) : '未批改',
                    'auditCount' => $assignment->auditCount, // 批改次数
                ]
            ];
        });

        // 统计信息
        $stats = [
            'totalSubmissions' => $submittedAssignments->count(),
            'statusBreakdown' => [
                'editing' => $submittedAssignments->where('submissionStatus', 'editing')->count(),
                'applied' => $submittedAssignments->where('submissionStatus', 'applied')->count(),
                'reediting' => $submittedAssignments->where('submissionStatus', 'reediting')->count(),
                'confirmed' => $submittedAssignments->where('submissionStatus', 'confirmed')->count(),
                'rejected' => $submittedAssignments->where('submissionStatus', 'rejected')->count(),
            ],
            'gradingBreakdown' => [
                'graded' => $submittedAssignments->whereNotNull('latestScore')->count(),
                'ungraded' => $submittedAssignments->whereNull('latestScore')->count(),
            ]
        ];

        // 作业基本信息
        $assignmentInfo = [
            'id' => $assignment->id,
            'name' => $assignment->name,
            'description' => $assignment->remark,
            'courseId' => $course->id,
            'courseName' => $course->name,
            'dueDate' => date('Y-m-d H:i:s', $assignment->modifytime),
        ];

        return $this->respond_success(
            200,
            '获取已提交作业列表成功',
            [
                'assignment' => $assignmentInfo,
                'statistics' => $stats,
                'submittedAssignments' => $formattedAssignments
            ]
        )();
    }

    /**
     * 检查用户权限（教师或助教）
     */
    private function checkUserPermission($userId, $courseId)
    {
        // 1. 检查是否是课程教师（管理员）
        $isTeacher = DB::table('categories')
            ->where('id', $courseId)
            ->where('type', 'guided')
            ->where('adminuid', $userId)
            ->exists();

        if ($isTeacher) {
            return true;
        }

        // 2. 检查是否是课程助教
        $isAssistant = DB::table('categories')
            ->where('id', $courseId)
            ->where('type', 'guided')
            ->whereExists(function ($query) use ($userId) {
                $query->select(DB::raw(1))
                      ->from('groups as g')
                      ->join('groupusers as gu', 'g.id', '=', 'gu.groupid')
                      ->whereRaw('g.orgid = categories.id')
                      ->where('gu.uid', $userId)
                      ->whereIn('g.roleid', [174, 184]); // 审核助手或约稿助手角色
            })
            ->exists();

        return $isAssistant;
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