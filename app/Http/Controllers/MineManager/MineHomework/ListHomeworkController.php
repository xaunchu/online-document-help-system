<?php

namespace App\Http\Controllers\MineManager\MineHomework;

use App\Http\Controllers\Controller;
use App\Http\Controllers\ModuleController;
use Illuminate\Http\Request;
use App\Models\Category;

class ListHomeworkController extends ModuleController
{
    //
    public function __construct() {
        parent::__construct(201, "获取课程作业列表");
    }

    public function action(Request $req) {
        $courseid = $req->courseid;
        $homework = Category::where("fid", $courseid)
        ->get();
        
        return $this->respond_process(
            201,
            "获取作业信息成功",
            'success',
            $homework,
            []
        );
    }
}
