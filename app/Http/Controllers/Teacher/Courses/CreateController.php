<?php

namespace App\Http\Controllers\Teacher\Courses;

use App\Http\Controllers\ModuleController;
use App\Models\Category;
use App\Models\Group;
use App\Models\Groupuser;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use GResponse;
use Throwable;

/**
 * 教师创建课程控制器
 * 基于 Audits 权限机制：只有教务和教师可以创建课程
 */
class CreateController extends ModuleController
{
    public function __construct()
    {
        parent::__construct(502, '创建课程');
    }

    /**
     * 验证用户权限和表单数据
     */
    private function action_validate(Request $req): GResponse
    {
        // 权限验证：检查用户是否为教务或教师
        // 101[error]您不是教务或教师，无权创建课程！
        $hasPermission = Groupuser::from('groupusers AS gu')
            ->leftJoin('groups AS g', 'gu.groupid', '=', 'g.id')
            ->leftJoin('grouproles AS gr', 'g.roleid', '=', 'gr.id')
            ->where('gu.uid', Auth::id())
            ->where(function ($query) {
                // 教务：genre='general', name='academic'
                $query->where(function ($q) {
                    $q->where('gr.genre', 'general')
                      ->where('gr.name', 'academic');
                })
                // 或者教师：genre='admin', name='guider'
                ->orWhere(function ($q) {
                    $q->where('gr.genre', 'admin')
                      ->where('gr.name', 'guider');
                });
            })
            ->exists();

        if (!$hasPermission) {
            return $this->respond_error(101, '您不是教务或教师，无权创建课程！');
        }

        // 表单验证
        // 102[error]课程名称不能为空！
        if (!$req->has('courseName') || trim($req->courseName) === '') {
            return $this->respond_error(102, '课程名称不能为空！');
        }

        // 103[error]教师姓名不能为空！
        if (!$req->has('teacherName') || trim($req->teacherName) === '') {
            return $this->respond_error(103, '教师姓名不能为空！');
        }

        // 104[error]开始日期不能为空！
        if (!$req->has('startDate') || trim($req->startDate) === '') {
            return $this->respond_error(104, '开始日期不能为空！');
        }

        // 105[error]结束日期不能为空！
        if (!$req->has('endDate') || trim($req->endDate) === '') {
            return $this->respond_error(105, '结束日期不能为空！');
        }

        // 106[error]结束日期必须晚于开始日期！
        $startDate = strtotime($req->startDate);
        $endDate = strtotime($req->endDate);
        if ($endDate <= $startDate) {
            return $this->respond_error(106, '结束日期必须晚于开始日期！');
        }

        // 107[error]课程名称已存在！
        $existingCourse = Category::where('name', $req->courseName)
            ->where('type', 'guided')
            ->where('adminuid', Auth::id())
            ->whereNull('fid')
            ->where('isenable', 'y')
            ->exists();

        if ($existingCourse) {
            return $this->respond_error(107, '您已创建过同名课程，请使用不同的课程名称！');
        }

        // 通过验证
        return $this->respond_success(0, '通过验证！')
            ->setLoad('startDate', $startDate)
            ->setLoad('endDate', $endDate);
    }

    /**
     * 创建课程
     */
    public function action(Request $req): Response
    {
        // <200 验证
        $gres = $this->action_validate($req);
        if (!$gres->issuccess()) {
            return $gres();
        }

        // >=200 创建课程
        $startDate = $gres->getLoad('startDate');
        $endDate = $gres->getLoad('endDate');
        $currentTime = time();

        DB::beginTransaction();
        try {
            // 1. 创建课程分类
            $category = new Category();
            $category->name = trim($req->courseName);
            $category->type = 'guided';  // 课程类型
            $category->fid = null;  // 顶级分类（NULL）
            $category->adminuid = Auth::id();  // 管理员（教师ID）
            $category->creatoruuid = Auth::id();  // 创建者ID
            $category->createtime = $currentTime;
            $category->modifytime = $currentTime;
            $category->modifieruuid = Auth::id();  // 修改者ID
            $category->isenable = 'y';  // 启用状态
            $category->plainclicks = 0;  // 点击数初始化为0
            
            // 将课程信息存储到 remark 字段（合并描述和扩展信息）
            $courseInfo = [
                'description' => trim($req->description ?? ''),
                'teacherName' => trim($req->teacherName),
                'startDate' => $req->startDate,
                'endDate' => $req->endDate,
                'status' => $req->status ?? 'active',
                'maxStudents' => $req->maxStudents ? (int)$req->maxStudents : null,
            ];
            // 使用 JSON 格式存储完整课程信息
            $category->remark = json_encode($courseInfo, JSON_UNESCAPED_UNICODE);
            
            // 计算排序值（获取当前最大 rank + 1）
            $maxRank = Category::where('type', 'guided')
                ->whereNull('fid')
                ->max('rank') ?? 0;
            $category->rank = $maxRank + 1;

            if (!$category->save()) {
                throw new Throwable("课程分类创建失败！");
            }

            // 2. 创建课程群组（用于管理学生）
            $group = new Group();
            $group->name = $category->name . '学生组';
            $group->roleid = $this->getStudentRoleId();  // 学生角色
            $group->adminuid = Auth::id();
            $group->orgclientsystemid = 15;  // 客户端系统ID
            $group->orgid = 1;  // 组织ID

            if (!$group->save()) {
                throw new Throwable("课程群组创建失败！");
            }

            // 3. 关联群组到课程
            $category->groupid = $group->id;
            if (!$category->save()) {
                throw new Throwable("课程群组关联失败！");
            }

            DB::commit();

            // 200[success]课程创建成功！
            return $this->respond_success(
                200,
                '课程创建成功！',
                [
                    'course' => [
                        'id' => $category->id,
                        'courseName' => $category->name,
                        'description' => $courseInfo['description'],
                        'teacherName' => $courseInfo['teacherName'],
                        'startDate' => $courseInfo['startDate'],
                        'endDate' => $courseInfo['endDate'],
                        'status' => $courseInfo['status'],
                        'creatorName' => Auth::user()->realname,
                        'studentCount' => 0,
                        'assignmentCount' => 0,
                        'rank' => $category->rank,
                    ]
                ]
            )();
        } catch (Throwable $e) {
            DB::rollBack();
            // 201[error]课程创建失败！
            return $this->respond_error(201, '课程创建失败：' . $e->getMessage())();
        }
    }

    /**
     * 获取学生角色ID
     * 从 grouproles 表中查询 genre='general' AND name='guided' 的角色ID
     */
    private function getStudentRoleId(): int
    {
        $role = DB::table('grouproles')
            ->where('genre', 'general')
            ->where('name', 'guided')
            ->first();

        if (!$role) {
            // 如果找不到角色，抛出异常
            throw new Throwable("系统配置错误：未找到学生角色！");
        }

        return $role->id;
    }
}
