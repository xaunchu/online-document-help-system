<?php

namespace App\Http\Controllers\MineManager\MineArticles;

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
        parent::__construct(201, '我的文章');
    }
    /**
     * “我”可能以1种角色看到我的：
     * 1. 用户。
     *  可以看到自己的所有文章和自己收藏的所有文章。
     *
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
        $uids = Auth::user()->users()->pluck('uuid');

        // >=200
        // 我的文章
        $articles = Article::select([
            'id',
            'title',
            'createtime',
            'modifytime',
            'status'
        ])->where('isdeleted', 'n')
        ->whereIn('creatoruuid', $uids)
        ->orderByDesc('modifytime')->get();
        $articles->each(function ($item, $key) {
            $item['isMine'] = true;
            return $item;
        });
        // 收藏文章
        $collectArticles = Article::select([
            'id',
            'title',
            'createtime',
            'modifytime',
            'status'
        ])
        ->whereHas('favorites', function ($query) {
            $query->where('creatoruuid', Auth::user()->uuid);
        })->get();
        $collectArticles->each(function ($item, $key) {
            $item['isMine'] = false;
            return $item;
        });
        // 连接
        $articles = $articles->push($collectArticles)->flatten();

        if ($articles->count() != 0) {
            return $this->respond_process(
                200,
                '获取文章数据成功！',
                'success',
                $articles,
                []
            );
        } else {
            return $this->respond_process(
                201,
                '没有匹配的文章记录！',
                'warning',
                [],
                []
            );
        }
    }

    private function action_validate(Request $req)
    {
        // 通过验证
        return false;
    }
}
