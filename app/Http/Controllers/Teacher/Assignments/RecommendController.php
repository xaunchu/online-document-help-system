<?php

namespace App\Http\Controllers\Teacher\Assignments;

use App\Http\Controllers\ModuleController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

/**
 * 教师推荐学生作业为范文
 * POST /teacher/assignments/{assignmentId}/submissions/{submissionId}/recommend
 */
class RecommendController extends ModuleController
{
    public function __construct()
    {
        parent::__construct(404, '推荐作业');
    }

    public function action(Request $req, $assignmentId, $submissionId)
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
                return $this->respond_warning(403, '您没有权限推荐该作业')();
            }

            // 3. 验证提交是否存在并且属于该作业
            $submission = DB::table('articles as a')
                ->join('catarticles as ca', 'ca.articleid', '=', 'a.id')
                ->where('a.id', $submissionId)
                ->where('ca.categoryid', $assignmentId)
                ->select('a.*')
                ->first();

            if (!$submission) {
                return $this->respond_warning(404, '提交不存在或不属于该作业')();
            }

            // 4. 检查提交是否已被批改(只能推荐已批改的作业)
            $grading = DB::table('artaudits')
                ->where('articleid', $submissionId)
                ->whereNotNull('point')
                ->orderBy('createtime', 'desc')
                ->first();

            if (!$grading) {
                return $this->respond_warning(400, '只能推荐已批改的作业')();
            }

            // 5. 切换推荐状态
            $isCurrentlyRecommended = $submission->isrecommended === 'y';
            $newStatus = $isCurrentlyRecommended ? 'n' : 'y';
            
            $now = time();
            
            DB::table('articles')
                ->where('id', $submissionId)
                ->update([
                    'isrecommended' => $newStatus,
                    'recommenderuid' => $newStatus === 'y' ? $teacherId : null,
                    'recommendtime' => $newStatus === 'y' ? $now : null,
                    'ispublic' => $newStatus === 'y' ? 'y' : $submission->ispublic, // 推荐时自动设为公开
                ]);

            $message = $newStatus === 'y' ? '作业已推荐为范文' : '已取消推荐';

            return $this->respond_success(
                200,
                $message,
                [
                    'submissionId' => $submissionId,
                    'isRecommended' => $newStatus === 'y',
                    'recommendedAt' => $newStatus === 'y' ? date('Y-m-d H:i:s', $now) : null
                ]
            )();

        } catch (\Exception $e) {
            \Log::error('Teacher recommend submission error: ' . $e->getMessage(), [
                'assignmentId' => $assignmentId,
                'submissionId' => $submissionId,
                'trace' => $e->getTraceAsString()
            ]);

            return $this->respond_error(500, '推荐操作失败: ' . $e->getMessage())();
        }
    }
}
