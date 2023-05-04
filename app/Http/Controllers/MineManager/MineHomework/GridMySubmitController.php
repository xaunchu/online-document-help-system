<?php

namespace App\Http\Controllers\MineManager\MineHomework;

use App\Http\Controllers\MineManager\ModuleMineManagerController;
use App\Http\Controllers\Controller;
use App\Models\Article;
use App\Models\Catarticle;
use App\Models\Category;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class GridMySubmitController extends ModuleMineManagerController
{
    //
    public function __construct() {
        parent::__construct(201, "我的提交记录");
    }

    public function action(Request $req) {
        $categoryid = $req->categoryid;
        $category = Category::find($categoryid);
        $articles = $category->articles()->where('creatoruuid', Auth::user()->uuid)->get();
        if ($articles->isNotEmpty()) {
            return $this->respond_process(
                200,
                '获取我的提交数据成功！',
                'success',
                $articles,
                ['categoryid']
            );
        } else {
            return $this->respond_process(
                201,
                '获取我的提交失败！',
                'warning',
                [],
                ['categoryid']
            );
        }
    }
}
