<?php

namespace App\Http\Controllers\MineManager\MineHomework;

use App\Http\Controllers\Controller;
use App\Http\Controllers\ModuleController;
use Illuminate\Http\Request;
use App\Models\Category;

class ListCourseController extends ModuleController
{
    //
    public function __construct() {
        parent::__construct(201, "获取我的课程");
    }

    public function action() {
        $mycourse = Category::where([
            ['type', 'guided'],
            ['fid', null]
            
            ])
        ->orderByDesc('modifytime')
        ->get();

        return $this->respond_process(
            200,
            '获取我的课程信息成功',
            'success',
            $mycourse,
            []
        );
    }
}
