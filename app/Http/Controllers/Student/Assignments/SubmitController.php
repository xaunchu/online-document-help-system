<?php

namespace App\Http\Controllers\Student\Assignments;

use App\Http\Controllers\ModuleController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/**
 * 学生作业提交控制器
 * 学生提交作业
 */
class SubmitController extends ModuleController
{
    public function __construct()
    {
        parent::__construct(404, '提交作业');
    }

    public function action(Request $req, $assignmentId)
    {
        // 获取当前登录用户
        $user = Auth::user();
        if (!$user) {
            return $this->respond_warning(401, '未登录')();
        }

        $studentId = $user->id;

        // 验证作业是否存在（作业是categories表中的子分类）
        $assignment = DB::table('categories')
            ->where('id', $assignmentId)
            ->where('isenable', 'y')
            ->first();

        if (!$assignment) {
            return $this->respond_warning(404, '作业不存在')();
        }

        // 获取课程ID（作业的fid就是课程）
        $courseId = $assignment->fid;

        if (!$courseId) {
            return $this->respond_warning(404, '找不到作业所属课程')();
        }

        // 验证学生是否属于该课程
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
            return $this->respond_warning(403, '您不是该课程的学生，无权提交作业')();
        }

        // 获取提交内容
        $content = $req->input('content');
        if (empty($content)) {
            return $this->respond_warning(400, '提交内容不能为空')();
        }

        // 检查是否已经提交过（通过catarticles表查找）
        $existingSubmission = DB::table('articles as a')
            ->join('catarticles as ca', 'ca.articleid', '=', 'a.id')
            ->where('ca.categoryid', $assignmentId)
            ->where('a.adminuid', $studentId)
            ->select('a.*')
            ->first();

        $now = time();

        if ($existingSubmission) {
            // 更新现有提交
            DB::table('articles')
                ->where('id', $existingSubmission->id)
                ->update([
                    'content' => $content,
                    'status' => 'applied', // 已提交状态
                    'modifieruuid' => $studentId,
                    'modifytime' => $now
                ]);

            $articleId = $existingSubmission->id;
            $message = '作业重新提交成功';
        } else {
            // 创建新提交（插入到articles表）
            $articleId = DB::table('articles')->insertGetId([
                'title' => '作业提交', // 可以根据需要设置标题
                'content' => $content,
                'adminuid' => $studentId,
                'status' => 'applied', // 已提交
                'ispublic' => 'n',
                'creatoruuid' => $studentId,
                'createtime' => $now,
                'modifieruuid' => $studentId,
                'modifytime' => $now
            ]);
            
            // 在catarticles表中创建关联
            DB::table('catarticles')->insert([
                'categoryid' => $assignmentId,
                'articleid' => $articleId,
                'createtime' => $now,
                'rank' => 0
            ]);

            $message = '作业提交成功';
        }

        return $this->respond_success(
            201,
            $message,
            [
                'articleId' => $articleId,
                'assignmentId' => $assignmentId,
                'submittedAt' => date('Y-m-d H:i:s', $now)
            ]
        )();
    }
}
