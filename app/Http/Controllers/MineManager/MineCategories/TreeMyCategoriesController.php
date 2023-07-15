<?php

namespace App\Http\Controllers\MineManager\MineCategories;

use App\Http\Controllers\MineManager\ModuleMineManagerController;
use Illuminate\Http\Request;
use App\Models\Category;
use Illuminate\Support\Facades\Auth;

class TreeMyCategoriesController extends ModuleMineManagerController
{
    /** 构造函数
     */
    public function __construct()
    {
        parent::__construct(201, '文档系统的文章排序列表');
    }
    /**
     * “我”可能以1种角色看到系统下的文章：
     * 1. 用户。
     *  可以看到公开的所有文章。
     *
     * @param String $articleid 文章编号。
     *  articleid.available[1-6]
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
        // 我的所有身份
        // 我涉及类别管理的所有类别编号
        $mycategories = Category::select('*')
            ->where([
                ['isenable', 'y'],
                ['adminuid', Auth::id()]
            ])
            ->orderBy('id', 'desc')
            ->get();
        // 201 没有可管理的类别
        if ($mycategories->isEmpty()) {
            return response([
                'msgid' => 201,
                'msg' => '您没有可管理的类别！',
                'errs' => [],
                'data' => [],
            ]);
        }

        $categorytree = flat2tree($mycategories);

        if ($categorytree->isNotEmpty()) {
            return $this->respond_process(
                200,
                '获取类别数据成功！',
                'success',
                $categorytree,
                ['categoryid']
            );
        } else {
            return $this->respond_process(
                201,
                '类别获取失败！',
                'warning',
                [],
                ['categoryid']
            );
        }
    }

    private function action_validate(Request $req)
    {
        // 通过验证
        return false;
    }
}
