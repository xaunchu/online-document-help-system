<?php

namespace App\Http\Controllers\MineManager\MineHomework;

use App\Http\Controllers\MineManager\ModuleMineManagerController;
use Illuminate\Http\Request;
use App\Models\Category;
use Illuminate\Support\Facades\Auth;


class HomeworkCreateForTeacherController extends ModuleMineManagerController
{
    public function __construct() {
       parent::__construct(201, "创建作业");
    }

    public function action(Request $req) {

        $category = new Category();
        $category->name = $req->name;
        $category->remark = $req->content;
        $category->type = 'guided';
        $category->rank = 0;
        $category->isenable = 'y';
        $category->fid = $req->parentId;
        $category->creatoruuid = Auth::user()->uuid;
        $category->modifieruuid = Auth::user()->uuid;
        $category->adminuid = Auth::user()->uuid;
        $category->createtime = time();
        $category->modifytime = time();

        $success = $category->save();
        if ($success) {
            return $this->respond_process(
                200,
                '作业创建成功！',
                'success',
                [
                    'article' => [
                        'id' => $category->id,
                        'title' => $category->name,
                        'content' => $category->remark,
                        'creatoruuid' => $category->creatoruuid,
                        'adminuid' => $category->adminuid,
                        'type' => $category->type,
                        'createtime' => $category->createtime,
                        'modifieruuid' => $category->modifieruuid,
                        'modifytime' => $category->modifytime,
                    ],
                ],
                []
            );
        } else {
            return $this->respond_process(
                201,
                '作业创建失败！',
                'warning',
                [],
                []
            );
        }
    }
}
