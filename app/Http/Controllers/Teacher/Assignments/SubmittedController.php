<?php

namespace App\Http\Controllers\Teacher\Assignments;

use App\Http\Controllers\ModuleController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

/**
 * 教师查看作业的所有提交
 * GET /teacher/assignments/{assignmentId}/submitted
 */
class SubmittedController extends ModuleController
{
    public function __construct()
    {
        parent::__construct(404, '查看提交');
    }

    public function action(Request $req, $assignmentId)
    {
        try {
            $user = Auth::user();
            if (!$user) {
                return $this->respond_warning(401, '未登录')();
            }

            $teacherId = $user->id;

            // 1. 验证作业是否存在
            $assignment = DB::table('categories')
                ->where('id', $assignmentId)
                ->where('isenable', 'y')
                ->first();

            if (!$assignment) {
                return $this->respond_warning(404, '作业不存在')();
            }

            // 2. 验证权限(教师或助教)
            $courseId = $assignment->fid;
            
            $isTeacher = DB::table('categories as course')
                ->where('course.id', $courseId)
                ->where('course.adminuid', $teacherId)
                ->exists();

            $isAssistant = false;
            if (!$isTeacher) {
                // 检查是否是助教(通过groupusers和groups的roleid判断)
                $isAssistant = DB::table('groupusers as gu')
                    ->join('groups as g', 'gu.groupid', '=', 'g.id')
                    ->join('categories as c', 'c.groupid', '=', 'g.id')
                    ->where('c.id', $courseId)
                    ->where('gu.uid', $teacherId)
                    ->where('g.roleid', 174) // 助教角色ID
                    ->exists();
            }

            if (!$isTeacher && !$isAssistant) {
                return $this->respond_warning(403, '您没有权限查看该作业的提交')();
            }

            // 3. 查询所有提交
            $submissions = DB::table('articles as a')
                ->select(
                    'a.id as articleId',
                    'a.title as submissionTitle',
                    'a.content as submissionContent',
                    'a.createtime as submittedAt',
                    'a.status as submissionStatus',
                    'a.isrecommended as isRecommended',
                    'a.recommendtime as recommendedAt',
                    'u.id as studentId',
                    'u.name as studentAccount',
                    'u.realname as studentName',
                    'grading.point as latestScore',
                    'grading.content as latestComment',
                    'grading.createtime as lastGradedAt'
                )
                ->join('catarticles as ca', 'ca.articleid', '=', 'a.id')
                ->join('users as u', 'a.adminuid', '=', 'u.id')
                ->leftJoin('artaudits as grading', function ($join) {
                    $join->on('grading.articleid', '=', 'a.id')
                         ->whereNotNull('grading.point')
                         ->whereRaw('grading.createtime = (
                             SELECT MAX(createtime) 
                             FROM artaudits 
                             WHERE articleid = a.id 
                             AND point IS NOT NULL
                         )');
                })
                ->where('ca.categoryid', $assignmentId)
                ->where('a.status', '!=', 'editing')
                ->orderBy('a.createtime', 'desc')
                ->get();

            // 4. 格式化数据
            $formattedSubmissions = $submissions->map(function ($item) {
                return [
                    'studentInfo' => [
                        'studentId' => $item->studentId,
                        'studentAccount' => $item->studentAccount,
                        'studentName' => $item->studentName ?: $item->studentAccount
                    ],
                    'submissionInfo' => [
                        'articleId' => $item->articleId,
                        'submissionTitle' => $item->submissionTitle,
                        'submissionContent' => $item->submissionContent,
                        'submittedAt' => $item->submittedAt ? date('Y-m-d H:i:s', $item->submittedAt) : null,
                        'submissionStatus' => $item->submissionStatus,
                        'isRecommended' => $item->isRecommended === 'y',
                        'recommendedAt' => $item->recommendedAt ? date('Y-m-d H:i:s', $item->recommendedAt) : null
                    ],
                    'gradingInfo' => [
                        'latestScore' => $item->latestScore,
                        'latestComment' => $item->latestComment,
                        'lastGradedAt' => $item->lastGradedAt ? date('Y-m-d H:i:s', $item->lastGradedAt) : null
                    ]
                ];
            });

            return $this->respond_success(
                200,
                '获取提交列表成功',
                [
                    'assignment' => [
                        'id' => $assignment->id,
                        'name' => $assignment->name,
                        'description' => $assignment->remark
                    ],
                    'submittedAssignments' => $formattedSubmissions
                ]
            )();

        } catch (\Exception $e) {
            \Log::error('Teacher get submitted assignments error: ' . $e->getMessage(), [
                'assignmentId' => $assignmentId,
                'trace' => $e->getTraceAsString()
            ]);

            return $this->respond_error(500, '获取提交列表失败: ' . $e->getMessage())();
        }
    }
}
