<?php

namespace App\Http\Controllers\CategoriesManager;

use App\Http\Controllers\CategoriesManager\ModuleCategoriesManagerController;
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

class GridSubCategoriesController extends ModuleCategoriesManagerController
{
    /** 构造函数
     */
    public function __construct()
    {
        parent::__construct(201, '类别下的子类别列表');
    }
    /**
     * “我”可能以1种角色看到系统下的类别下的子类别：
     * 1. 用户。
     *  可以看到公开的所有类别下的子类别。
     *
     * @param String $categoryid 类别编号。
     *  categoryid.available[1-5]
     * @param String $keywords 关键字。
     *  keywords.available[1-2]
     *
     * @return Mix 结果。
     *  200. 获取文章成功，且非空。
     */
    public function action(Request $req)
    {
        // <200
        if ($res = $this->action_validate($req)) {
            return $res;
        }

        // >=200
        $categoryid = $req->categoryid;
        // $keywords = strlen($request->keywords) > 32 ? substr($request->keywords, 0, 32) : $request->keywords;
        // $keywords = explode(" ", $keywords);
        $categories = Category::where('fid', $categoryid)->get();
        // // 将空格分隔的关键字逐个以“与”的方式加入条件
        // foreach ($keywords as $keyword) {
        //     $keyword = trim($keyword);
        //     echo($keyword);
        //     if ($keyword) {
        //         $records = $records->where(function ($query) use ($keyword) {
        //             $query->where('cat.name', 'LIKE', '%' . $keyword . '%')
        //                 ->orWhere('u.name', 'LIKE', '%' . $keyword . '%')
        //                 ->orWhere('u.realname', 'LIKE', '%' . $keyword . '%');
        //         });
        //     }
        // }
        if (!$categories->isEmpty()) {
            return $this->respond_process(
                200,
                '获取文章数据成功！',
                'success',
                $categories,
                ['categoryid']
            );
        } else {
            return $this->respond_process(
                201,
                '文章获取失败！',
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
        // keywords.available
        if ($res = $this->validate_keywords_available($req)) {
            return $res;
        }
        // 通过验证
        return false;
    }
}
