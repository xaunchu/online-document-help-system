<?php

namespace App\Http\Controllers\Teacher\Assignments;

use App\Http\Controllers\ModuleController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

/**
 * 教师更新作业控制器
 * 教师修改作业的内容（作业要求）
 */
class UpdateController extends ModuleController
{
    public function __construct()
    {
        parent::__construct(406, '更新作业');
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

        // 验证用户权限（教师或助教）
        $isTeacher = $assignment->adminuid == $user->id; // 是作业的管理员
        
        // 检查是否是助教
        $isAssistant = DB::table('groupusers as gu')
            ->join('groups as g', 'gu.groupid', '=', 'g.id')
            ->join('grouproles as gr', 'g.roleid', '=', 'gr.id')
            ->where('gu.uid', $user->id)
            ->where('g.id', $assignment->groupid)
            ->whereIn('gr.name', ['assistant', 'teacher'])
            ->exists();

        if (!$isTeacher && !$isAssistant) {
            return $this->respond_warning(403, '无权限修改该作业')();
        }

        // 表单验证
        $validator = Validator::make($req->all(), [
            'content' => 'nullable|string',
            'title' => 'nullable|string|max:255',
            'description' => 'nullable|string',
            'dueDate' => 'nullable|date'
        ], [
            'title.max' => '作业标题不能超过255个字符',
            'dueDate.date' => '截止日期格式不正确'
        ]);

        if ($validator->fails()) {
            return $this->respond_warning(400, $validator->errors()->first())();
        }

        // 构建更新数据
        $updateData = [];
        
        // 更新作业要求（存储在 remark 字段）
        if ($req->has('content')) {
            $updateData['remark'] = $req->input('content', '');
        }
        
        // 更新标题
        if ($req->has('title')) {
            $title = $req->input('title');
            if (!empty($title)) {
                $updateData['name'] = $title;
            }
        }
        
        // 更新截止时间
        if ($req->has('dueDate')) {
            $dueDate = $req->input('dueDate');
            if (!empty($dueDate)) {
                $updateData['modifytime'] = strtotime($dueDate);
            }
        }
        
        // 记录修改者和修改时间
        $updateData['modifieruuid'] = $user->id;
        $updateData['sorttime'] = time(); // 使用 sorttime 记录最后编辑时间

        if (empty($updateData)) {
            return $this->respond_warning(400, '没有需要更新的内容')();
        }

        try {
            // 更新作业信息
            DB::table('categories')
                ->where('id', $assignmentId)
                ->update($updateData);

            return $this->respond_success(
                200,
                '作业更新成功',
                [
                    'assignmentId' => $assignmentId,
                    'updatedFields' => array_keys($updateData),
                    'updatedAt' => date('Y-m-d H:i:s')
                ]
            )();

        } catch (\Exception $e) {
            \Log::error('更新作业失败: ' . $e->getMessage());
            return $this->respond_error(500, '更新作业失败: ' . $e->getMessage())();
        }
    }
}
