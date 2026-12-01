<?php

namespace App\Http\Controllers\Teacher\Assignments;

use App\Http\Controllers\ModuleController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

/**
 * 教师创建作业控制器
 * 教师在指定课程下创建新作业
 */
class CreateController extends ModuleController
{
    public function __construct()
    {
        parent::__construct(405, '创建作业');
    }

    public function action(Request $req, $courseId)
    {
        // 获取当前登录用户
        $user = Auth::user();
        if (!$user) {
            return $this->respond_warning(401, '未登录')();
        }

        // 验证用户是否是该课程的管理员
        $course = DB::table('categories')
            ->where('id', $courseId)
            ->where('type', 'guided')
            ->where('adminuid', $user->id)
            ->first();

        if (!$course) {
            return $this->respond_warning(403, '您不是该课程的管理员')();
        }

        // 获取作业信息
        $title = $req->input('title');
        $description = $req->input('description');
        $dueDate = $req->input('dueDate');

        if (empty($title)) {
            return $this->respond_warning(400, '作业标题不能为空')();
        }

        // 创建作业（插入到categories表作为课程的子分类）
        $now = time();
        $dueDateTimestamp = !empty($dueDate) ? strtotime($dueDate) : ($now + 7 * 24 * 3600); // 默认7天后

        // 获取课程的groupid
        $courseGroupId = DB::table('categories')
            ->where('id', $courseId)
            ->value('groupid');

        if (!$courseGroupId) {
            return $this->respond_warning(404, '找不到课程信息')();
        }

        // 获取当前课程下作业的最大rank值，用于排序
        $maxRank = DB::table('categories')
            ->where('fid', $courseId)
            ->where('type', 'guided')
            ->max('rank');
        
        $newRank = ($maxRank ?? 0) + 1;

        $assignmentId = DB::table('categories')->insertGetId([
            'name' => $title,
            'remark' => $description ?? '',
            'type' => 'guided',
            'fid' => $courseId,  // 设置父分类为课程ID
            'adminuid' => $user->id,  // 作业管理员
            'groupid' => $courseGroupId,  // 继承课程的groupid
            'rank' => $newRank,  // 排序号
            'creatoruuid' => $user->id,
            'createtime' => $now,
            'modifieruuid' => $user->id,
            'modifytime' => $dueDateTimestamp,  // 使用截止时间作为修改时间
            'isenable' => 'y',
            'plainclicks' => 0,
        ]);

        return $this->respond_success(
            201,
            '作业创建成功',
            [
                'assignmentId' => $assignmentId,
                'title' => $title,
                'dueDate' => date('Y-m-d H:i:s', $dueDateTimestamp),
                'createdAt' => date('Y-m-d H:i:s', $now)
            ]
        )();
    }
}
