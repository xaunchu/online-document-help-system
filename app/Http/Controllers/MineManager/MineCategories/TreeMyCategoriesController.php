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
        $uids = Auth::user()->users()->pluck('uuid');
        // 我涉及类别管理的所有类别编号
        $mycategories = Category::select('*')
            // ->whereIn('adminuuid', $uids)
            ->where([
                    ['isenable', '=', 'y'],
                    ['adminuid', '=', $uids]
                    ])
            ->orderBy('id', 'desc')
            ->get();
        $ids = $mycategories
            ->pluck('id')
            ->unique();
        // 201 没有可管理的类别
        if (empty($ids)) {
            return response([
                'msgid' => 201,
                'msg' => '您没有可管理的类别！',
                'errs' => [],
                'data' => [],
            ]);
        }

        // 200
        $topcategories = Category::select('*')
            // ->whereIn('id', $ids)
            ->whereNull('fid')
            ->where([
                    ['type', '=', 'category'],
                    ['adminuid', '=', $uids]
                    ])
            ->get();
        // 最顶层节点
        $nodes_topcategory = new Collection();
        $topcategories->each(function ($topcategory) use (&$nodes_topcategory) {
            if (!$nodes_topcategory->has($topcategory->id)) {
                $nodes_topcategory->put($topcategory->id, [
                    'id' => $topcategory->id,
                    'value' => $topcategory->name,
                    'items' => new Collection(),
                ]);
            }
        });

        $mycategories->each(function ($mycategory) use (&$nodes_topcategory) {
            if (!is_null($mycategory->fid)) {
                $node_topcategory = $nodes_topcategory->get($mycategory->fid);
                $node_topcategory['items']->push([
                    'id' => $mycategory->id,
                    'value' => $mycategory->name,
                    'items' => new Collection(),
                ]);
                $nodes_topcategory->put($mycategory->fid, $node_topcategory);
            }
        });

        if ($nodes_topcategory->isNotEmpty()) {
            return $this->respond_process(
                200,
                '获取类别数据成功！',
                'success',
                $nodes_topcategory->values(),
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
