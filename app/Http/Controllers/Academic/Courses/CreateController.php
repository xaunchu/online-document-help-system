<?php

namespace App\Http\Controllers\Academic\Courses;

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
 * 教务创建课程控制器
 * 教务人员可以为其他教师创建课程
 */
class CreateController extends ModuleController
{
    public function __construct()
    {
        parent::__construct(602, '教务创建课程');
    }

    /**
     * 验证用户权限和表单数据
     */
    private function action_validate(Request $req): GResponse
    {
        // 权限验证：检查用户是否为教务
        // 101[error]您不是教务人员，无权使用此功能！
        $hasPermission = Groupuser::from('groupusers AS gu')
            ->leftJoin('groups AS g', 'gu.groupid', '=', 'g.id')
            ->leftJoin('grouproles AS gr', 'g.roleid', '=', 'gr.id')
            ->where([
                ['gu.uid', Auth::id()],
                ['gr.genre', 'general'],
                ['gr.name', 'academic'],
            ])
            ->exists();

        if (!$hasPermission) {
            return $this->respond_error(101, '您不是教务人员，无权使用此功能！');
        }

        // 表单验证（同教师创建）
        if (!$req->has('courseName') || trim($req->courseName) === '') {
            return $this->respond_error(102, '课程名称不能为空！');
        }

        if (!$req->has('teacherName') || trim($req->teacherName) === '') {
            return $this->respond_error(103, '教师姓名不能为空！');
        }

        if (!$req->has('startDate') || trim($req->startDate) === '') {
            return $this->respond_error(104, '开始日期不能为空！');
        }

        if (!$req->has('endDate') || trim($req->endDate) === '') {
            return $this->respond_error(105, '结束日期不能为空！');
        }

        $startDate = strtotime($req->startDate);
        $endDate = strtotime($req->endDate);
        if ($endDate <= $startDate) {
            return $this->respond_error(106, '结束日期必须晚于开始日期！');
        }

        // 108[error]必须指定授课教师的用户ID！
        if (!$req->has('teacherUid') || !is_numeric($req->teacherUid)) {
            return $this->respond_error(108, '必须指定授课教师的用户ID！');
        }

        // 109[error]指定的教师不存在！
        $teacher = DB::table('users')
            ->where('id', $req->teacherUid)
            ->where('isenable', 'y')
            ->first();

        if (!$teacher) {
            return $this->respond_error(109, '指定的教师不存在或已停用！');
        }

        // 通过验证
        return $this->respond_success(0, '通过验证！')
            ->setLoad('startDate', $startDate)
            ->setLoad('endDate', $endDate)
            ->setLoad('teacher', $teacher);
    }

    /**
     * 创建课程（教务版本）
     */
    public function action(Request $req): Response
    {
        $gres = $this->action_validate($req);
        if (!$gres->issuccess()) {
            return $gres();
        }

        $startDate = $gres->getLoad('startDate');
        $endDate = $gres->getLoad('endDate');
        $teacher = $gres->getLoad('teacher');
        $currentTime = time();

        DB::beginTransaction();
        try {
            // 创建课程（管理员为指定教师）
            $category = new Category();
            $category->name = trim($req->courseName);
            $category->type = 'guided';
            $category->fid = null;  // 顶级分类（NULL）
            $category->adminuid = $teacher->id;  // 授课教师ID
            $category->creatoruuid = Auth::id();  // 创建者（教务）ID
            $category->createtime = $currentTime;
            $category->modifytime = $currentTime;
            $category->modifieruuid = Auth::id();  // 修改者ID
            $category->isenable = 'y';  // 启用状态
            $category->plainclicks = 0;  // 点击数初始化为0
            
            // 将课程信息存储到 remark 字段（合并描述和扩展信息）
            $courseInfo = [
                'description' => trim($req->description ?? ''),
                'teacherName' => $teacher->realname,
                'startDate' => $req->startDate,
                'endDate' => $req->endDate,
                'status' => $req->status ?? 'active',
                'maxStudents' => $req->maxStudents ? (int)$req->maxStudents : null,
                'createdBy' => 'academic',  // 标记由教务创建
                'createdByName' => Auth::user()->realname,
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

            // 创建学生组
            $group = new Group();
            $group->name = $category->name . '学生组';
            $group->roleid = $this->getStudentRoleId();
            $group->adminuid = $teacher->id;
            $group->orgclientsystemid = 15;  // 客户端系统ID
            $group->orgid = 1;  // 组织ID

            if (!$group->save()) {
                throw new Throwable("课程群组创建失败！");
            }

            $category->groupid = $group->id;
            if (!$category->save()) {
                throw new Throwable("课程群组关联失败！");
            }

            DB::commit();

            return $this->respond_success(
                200,
                '课程创建成功！已分配给教师：' . $teacher->realname,
                [
                    'course' => [
                        'id' => $category->id,
                        'courseName' => $category->name,
                        'description' => $courseInfo['description'],
                        'teacherName' => $teacher->realname,
                        'teacherUid' => $teacher->id,
                        'startDate' => $courseInfo['startDate'],
                        'endDate' => $courseInfo['endDate'],
                        'status' => $courseInfo['status'],
                        'creatorName' => Auth::user()->realname,
                        'rank' => $category->rank,
                    ]
                ]
            )();
        } catch (Throwable $e) {
            DB::rollBack();
            return $this->respond_error(201, '课程创建失败：' . $e->getMessage())();
        }
    }

    private function getStudentRoleId(): int
    {
        $role = DB::table('grouproles')
            ->where('genre', 'general')
            ->where('name', 'guided')
            ->first();

        if (!$role) {
            throw new Throwable("系统配置错误：未找到学生角色！");
        }

        return $role->id;
    }
}
