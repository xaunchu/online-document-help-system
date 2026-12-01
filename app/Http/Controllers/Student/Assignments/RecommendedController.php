<?php

namespace App\Http\Controllers\Student\Assignments;

use App\Http\Controllers\ModuleController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

/**
 * 学生查看推荐的范文作业
 * GET /student/assignments/{assignmentId}/recommended
 */
class RecommendedController extends ModuleController
{
    public function __construct()
    {
        parent::__construct(404, '查看推荐作业');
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

            // 3. 查询推荐的作业(范文)
            $recommendedSubmissions = DB::table('articles as a')
                ->select(
                    'a.id as submissionId',
                    'a.content as submissionContent',
                    'a.createtime as submittedAt',
                    'a.recommendtime as recommendedAt',
                    'u.name as studentName',
                    'u.realname as studentRealName',
                    'grading.point as score',
                    'grading.content as comment',
                    'grading.createtime as gradedAt'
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
                ->where('a.isrecommended', 'y')
                ->where('a.ispublic', 'y')
                ->orderBy('a.recommendtime', 'desc')
                ->get();

            // 4. 格式化数据
            $formattedSubmissions = $recommendedSubmissions->map(function ($item) {
                return [
                    'submissionId' => $item->submissionId,
                    'studentName' => $item->studentRealName ?: $item->studentName,
                    'submissionContent' => $item->submissionContent,
                    'submittedAt' => $item->submittedAt ? date('Y-m-d H:i:s', $item->submittedAt) : null,
                    'recommendedAt' => $item->recommendedAt ? date('Y-m-d H:i:s', $item->recommendedAt) : null,
                    'grading' => [
                        'score' => $item->score,
                        'comment' => $item->comment,
                        'gradedAt' => $item->gradedAt ? date('Y-m-d H:i:s', $item->gradedAt) : null
                    ]
                ];
            });

            return $this->respond_success(
                200,
                '获取推荐作业成功',
                [
                    'assignment' => [
                        'id' => $assignment->id,
                        'title' => $assignment->name,
                        'description' => $assignment->remark
                    ],
                    'recommendedSubmissions' => $formattedSubmissions,
                    'totalCount' => $formattedSubmissions->count()
                ]
            )();

        } catch (\Exception $e) {
            \Log::error('Student get recommended submissions error: ' . $e->getMessage(), [
                'assignmentId' => $assignmentId,
                'trace' => $e->getTraceAsString()
            ]);

            return $this->respond_error(500, '获取推荐作业失败: ' . $e->getMessage())();
        }
    }
}
