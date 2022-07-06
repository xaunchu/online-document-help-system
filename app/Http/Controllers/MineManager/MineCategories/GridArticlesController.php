<?php

namespace App\Http\Controllers\MineManager\MineCategories;

use App\Http\Controllers\MineManager\ModuleMineManagerController;
use Illuminate\Http\Request;
use App\Models\Article;
use App\Models\Artclick;
use App\Models\Artlike;
use App\Models\Category;
use App\Models\User;
use Exception;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use SebastianBergmann\Type\TypeName;

class GridArticlesController extends ModuleMineManagerController
{
    /** 构造函数
     */
    public function __construct()
    {
        parent::__construct(201, '我的类别的文章');
    }
    /**
     * “我”可能以1种角色看到我的：
     * 1. 用户。
     *  可以看到自己的所有文章和自己收藏的所有文章。
     *
     * @param categoryid 类别编号
     * categoryid.available[1-6]
     * @return Mix 结果。
     *  200. 获取文章集合成功，且非空。
     */
    public function action(Request $req)
    {
        // <200
        if ($res = $this->action_validate($req)) {
            return $res;
        }

        // >=200
        $categoryid = $req->categoryid;
        if($categoryid == '0'){ // 未分类
            $articles = Article::whereDoesntHave('categories', function ($query) {
                $query->where('type', '=', 'category');
            })->with(['categories', 'creators'])->where('isdeleted', 'n')->get();
        }else{
            $articles = Category::find($categoryid)->articles;
        }

        if ($articles->count() != 0) {
            return $this->respond_process(
                200,
                '获取文章数据成功！',
                'success',
                $articles,
                ['categoryid']
            );
        } else {
            return $this->respond_process(
                201,
                '没有匹配的文章记录！',
                'warning',
                [],
                ['categoryid']
            );
        }
    }

    private function action_validate(Request $req)
    {
        // categoryid.available
        if ($res = $this->validate_categoryid_available($req)) {
            return $res;
        }
        // 通过验证
        return false;
    }
}
