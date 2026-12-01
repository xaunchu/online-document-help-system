<?php

namespace App\Http\Controllers\Student\Courses;

use App\Http\Controllers\ModuleController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class DatasetController extends ModuleController
{
    public function __construct()
    {
        parent::__construct(407, '学生课程列表');
    }

    /**
     * 获取学生课程列表
     */
    public function action(Request $req)
    {
        // 获取当前登录用户
        $user = Auth::user();
        if (!$user) {
            return $this->respond_warning(401, '未登录')();
        }

        // 查询学生所在的学生群组
        $studentGroupIds = DB::table('groupusers')
            ->where('uid', $user->id)
            ->pluck('groupid')
            ->toArray();

        if (empty($studentGroupIds)) {
            return $this->respond_success(
                200,
                '暂无课程',
                ['courses' => []]
            )();
        }

        // 查询这些群组对应的课程
        $courses = DB::table('categories as c')
            ->join('groups as g', 'c.groupid', '=', 'g.id')
            ->leftJoin('users as u', 'c.adminuid', '=', 'u.id')
            ->whereIn('c.groupid', $studentGroupIds)
            ->where('c.type', 'guided')
            ->whereNull('c.fid')  // 只查课程(顶级分类)
            ->where('c.isenable', 'y')
            ->select(
                'c.id',
                'c.name as courseName',
                'c.remark as description',
                'c.createtime',
                'c.modifytime',
                'u.realname as teacherName',
                'u.name as teacherAccount',
                'g.name as groupName'
            )
            ->orderBy('c.createtime', 'desc')
            ->get();

        // 格式化课程数据
        $formattedCourses = $courses->map(function ($course) {
            // 统计该课程的作业数
            $assignmentCount = DB::table('categories')
                ->where('fid', $course->id)
                ->where('type', 'guided')
                ->where('isenable', 'y')
                ->count();

            return [
                'id' => $course->id,
                'courseName' => $course->courseName,
                'description' => $course->description,
                'teacherName' => $course->teacherName ?? $course->teacherAccount,
                'groupName' => $course->groupName,
                'assignmentCount' => $assignmentCount,
                'createdAt' => date('Y-m-d H:i:s', $course->createtime),
                'updatedAt' => date('Y-m-d H:i:s', $course->modifytime),
                'userRole' => 'student',  // 标记用户角色
            ];
        });

        return $this->respond_success(
            200,
            '成功获取学生课程列表',
            ['courses' => $formattedCourses]
        )();
    }
}
