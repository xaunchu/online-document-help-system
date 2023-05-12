<?php

namespace App\Http\Controllers\MineManager\MineHomework;

use App\Http\Controllers\MineManager\ModuleMineManagerController;
use App\Http\Controllers\Controller;
use App\Models\Category;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class HomeworkOrCourseController extends ModuleMineManagerController
{
    //
    public function __construct() {
        parent::__construct(201, "判断是课程作业还是课程");
    }

    public function action(Request $req) {
        $category = Category::find($req->id);
        if($category->fid != null) {
            $type = "homework";
        } else {
            $type = "course";
        }
        return $this->respond_process(
            200,
            '判断成功',
            'success',
            [
                'type' => $type
            ],
            []
        );
        // if ($category->fid != null) {
        //     return $this->respond_process(
        //         200,
        //         '判断成功',
        //         'success',
        //         [
        //             'type' => $type
        //         ],
        //         []
        //     );
        // } else {
        //     return $this->respond_process(
        //         201,
        //         '文章提交失败！',
        //         'warning',
        //         [],
        //         []
        //     );
        // }
    }
}
