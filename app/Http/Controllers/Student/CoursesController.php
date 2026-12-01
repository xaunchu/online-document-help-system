<?php

namespace App\Http\Controllers\Student;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class CoursesController extends Controller
{
    /**
     * 获取学生课程列表的数据集
     *
     * @param Request $req
     * @return \Illuminate\Http\JsonResponse
     */
    public function dataset(Request $req)
    {
        // 模拟数据
        $mockCourses = [
            [
                "id" => 1,
                "courseName" => "数据结构与算法",
                "teacherName" => "张三",
                "startDate" => "2024-09-01",
                "endDate" => "2025-01-15",
                "status" => "active",
                "assignmentCount" => 5,
                "completedAssignments" => 2
            ],
            [
                "id" => 2,
                "courseName" => "计算机网络",
                "teacherName" => "李四",
                "startDate" => "2024-09-01",
                "endDate" => "2025-01-15",
                "status" => "active",
                "assignmentCount" => 4,
                "completedAssignments" => 4
            ],
            [
                "id" => 3,
                "courseName" => "操作系统",
                "teacherName" => "王五",
                "startDate" => "2024-03-01",
                "endDate" => "2024-07-15",
                "status" => "finished",
                "assignmentCount" => 6,
                "completedAssignments" => 6
            ]
        ];

        return response()->json([
            'type' => 'success',
            'msg' => '成功获取学生课程列表（模拟数据）',
            'data' => [
                'courses' => $mockCourses
            ]
        ]);
    }
}
