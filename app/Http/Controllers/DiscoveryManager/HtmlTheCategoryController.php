<?php

namespace App\Http\Controllers\DiscoveryManager;

use App\Models\Category;
use Illuminate\Http\Request;

class HtmlTheCategoryController extends ModuleDiscoveryManagerController
{
    //
    public function __construct() {
        parent::__construct(201, "查看类别内容");
    }

    public function action(Request $req) {
        $category = Category::find($req->categoryid);
        return $this->respond_process(
            200,
            "获取类别信息成功!",
            'success',
            [
                'id' => $category->id,
                'title' => $category->name,
                'content' => $category->remark,
                'adminuid' => $category->adminuid,
                'adminrealname' => $category->admin()->first()->realname,
                'creatoruuid' => $category->creatoruuid,
                'creatorrealname' => $category->creators()->first()->realname,
                'createtime' => $category->createtime
                //剩下一些评论、收藏等之后再添加
            ],
            []
        );
    }
}
