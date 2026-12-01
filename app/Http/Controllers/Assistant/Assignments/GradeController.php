<?php

namespace App\Http\Controllers\Assistant\Assignments;

use App\Http\Controllers\ModuleController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

/**
 * 助教批改作业控制器
 * 助教批改学生提交的作业
 */
class GradeController extends ModuleController
{
    public function __construct()
    {
        parent::__construct(406, '批改作业');
    }

    public function action(Request $req, $assignmentId)
    {
        // 获取当前登录用户
        $user = Auth::user();
        if (!$user) {
            return $this->respond_warning(401, '未登录')();
        }

        // 验证作业是否存在（作业是categories表中的子分类）
        $assignment = DB::table('categories')
            ->where('id', $assignmentId)
            ->where('type', 'guided')
            ->whereNotNull('fid')  // 作业有父分类ID
            ->first();

        if (!$assignment) {
            return $this->respond_warning(404, '作业不存在')();
        }

        // 获取课程ID（作业的父分类就是课程）
        $courseId = $assignment->fid;

        if (!$courseId) {
            return $this->respond_warning(404, '找不到作业所属课程')();
        }

        // 获取课程信息
        $course = DB::table('categories')
            ->where('id', $courseId)
            ->first();

        if (!$course) {
            return $this->respond_warning(404, '课程不存在')();
        }

        // 权限验证：检查是否是教师或助教
        
        // 方法1: 检查是否是教师（课程创建者）
        $isTeacher = ($course->adminuid == $user->id);

        // 方法2: 检查是否是助教（通过助教群组）
        // 助教群组的命名规则：课程名 + "助教"（例如：TEST_Java课程学生 -> TEST_Java课程助教）
        $isAssistant = false;
        
        if (!$isTeacher) {
            // 获取学生群组名称
            $studentGroup = DB::table('groups')
                ->where('id', $course->groupid)
                ->first();
            
            if ($studentGroup) {
                // 推断助教群组名称（将"学生"替换为"助教"）
                $assistantGroupName = str_replace('学生', '助教', $studentGroup->name);
                
                // 查找助教群组并检查用户是否在其中
                $assistantGroup = DB::table('groups')
                    ->where('name', $assistantGroupName)
                    ->where('roleid', 174)  // audit 角色
                    ->first();
                
                if ($assistantGroup) {
                    $isAssistant = DB::table('groupusers')
                        ->where('groupid', $assistantGroup->id)
                        ->where('uid', $user->id)
                        ->exists();
                }
            }
        }

        // 最终权限判断
        if (!$isTeacher && !$isAssistant) {
            return $this->respond_warning(403, '您不是该课程的教师或助教，无权批改作业')();
        }

        // 获取批改参数
        $articleId = $req->input('articleId');  // 文章ID
        $comment = $req->input('comment');      // 评语
        $score = $req->input('score');          // 分数

        if (empty($articleId)) {
            return $this->respond_warning(400, '文章ID不能为空')();
        }

        // 验证文章是否存在且属于该作业
        $article = DB::table('articles')
            ->join('catarticles', 'articles.id', '=', 'catarticles.articleid')
            ->where('articles.id', $articleId)
            ->where('catarticles.categoryid', $assignmentId)
            ->select('articles.*')
            ->first();

        if (!$article) {
            return $this->respond_warning(404, '文章不存在或不属于该作业')();
        }

        // 插入批改记录到 artaudits 表
        $now = time();
        $auditId = DB::table('artaudits')->insertGetId([
            'articleid' => $articleId,
            'status' => 'confirmed',           // 批改后状态为 confirmed
            'content' => $comment ?? '',       // 批改评语
            'point' => $score ?? null,         // 分数(可空)
            'creatoruuid' => $user->id,        // 批改人ID
            'createtime' => $now,              // 批改时间
        ]);

        // 同时更新文章状态为 confirmed
        DB::table('articles')
            ->where('id', $articleId)
            ->update([
                'status' => 'confirmed',
                'auditoruid' => $user->id,
                'modifieruuid' => $user->id,
                'modifytime' => $now,
            ]);

        // 格式化返回数据
        $result = [
            'auditId' => $auditId,
            'articleId' => $articleId,
            'status' => 'confirmed',
            'comment' => $comment,
            'score' => $score,
            'gradedBy' => $user->id,
            'graderName' => $user->name ?? $user->loginname,
            'gradedAt' => date('Y-m-d H:i:s', $now),
        ];

        return $this->respond_success(
            200,
            '批改成功',
            $result
        )();
    }
}
