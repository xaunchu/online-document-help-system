<?php

namespace App\Http\Controllers\Student\Assignments;

use App\Http\Controllers\ModuleController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

/**
 * 学生查看自己的提交详情
 * GET /student/assignments/{assignmentId}/submission
 */
class SubmissionDetailController extends ModuleController
{
    public function __construct()
    {
        parent::__construct(404, '查看提交详情');
    }

    public function action(Request $req, $assignmentId)
    {
        try {
            $user = Auth::user();
            if (!$user) {
                return $this->respond_warning(401, '未登录')();
            }

            $studentId = $user->id;

            // 1. 验证作业是否存在
            $assignment = DB::table('categories')
                ->where('id', $assignmentId)
                ->where('isenable', 'y')
                ->first();

            if (!$assignment) {
                return $this->respond_warning(404, '作业不存在')();
            }

            // 2. 验证学生是否属于该课程
            $courseId = $assignment->fid;
            
            // 查询学生的群组ID
            $studentGroupIds = DB::table('groupusers')
                ->where('uid', $studentId)
                ->pluck('groupid')
                ->toArray();
            
            if (empty($studentGroupIds)) {
                return $this->respond_warning(403, '您不属于任何群组')();
            }
            
            // 验证课程的groupid是否在学生的群组中
            $isEnrolled = DB::table('categories')
                ->where('id', $courseId)
                ->whereIn('groupid', $studentGroupIds)
                ->exists();

            if (!$isEnrolled) {
                return $this->respond_warning(403, '您不是该课程的学生')();
            }

            // 3. 查询学生的提交
            $submission = DB::table('articles as a')
                ->join('catarticles as ca', 'ca.articleid', '=', 'a.id')
                ->where('ca.categoryid', $assignmentId)
                ->where('a.adminuid', $studentId)
                ->select('a.*')
                ->first();

            if (!$submission) {
                return $this->respond_warning(404, '您还未提交该作业')();
            }

            // 4. 查询批改信息
            $grading = DB::table('artaudits')
                ->where('articleid', $submission->id)
                ->whereNotNull('point')
                ->orderBy('createtime', 'desc')
                ->first();

            // 5. 格式化返回数据
            $responseData = [
                'assignment' => [
                    'id' => $assignment->id,
                    'title' => $assignment->name,
                    'description' => $assignment->remark,
                    'deadline' => $assignment->createtime // 需要根据实际字段调整
                ],
                'submission' => [
                    'id' => $submission->id,
                    'content' => $submission->content,
                    'status' => $submission->status,
                    'submittedAt' => $submission->createtime ? date('Y-m-d H:i:s', $submission->createtime) : null,
                    'lastModifiedAt' => $submission->modifytime ? date('Y-m-d H:i:s', $submission->modifytime) : null
                ],
                'grading' => null
            ];

            if ($grading) {
                $responseData['grading'] = [
                    'score' => $grading->point,
                    'comment' => $grading->content,
                    'gradedAt' => $grading->createtime ? date('Y-m-d H:i:s', $grading->createtime) : null
                ];
            }

            return $this->respond_success(
                200,
                '获取提交详情成功',
                $responseData
            )();

        } catch (\Exception $e) {
            \Log::error('Student get submission detail error: ' . $e->getMessage(), [
                'assignmentId' => $assignmentId,
                'trace' => $e->getTraceAsString()
            ]);

            return $this->respond_error(500, '获取提交详情失败: ' . $e->getMessage())();
        }
    }
}
