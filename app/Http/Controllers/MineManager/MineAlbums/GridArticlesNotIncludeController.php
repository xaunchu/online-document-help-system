<?php

namespace App\Http\Controllers\MineManager\MineAlbums;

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

class GridArticlesNotIncludeController extends ModuleMineManagerController
{
    /** 构造函数
     */
    public function __construct()
    {
        parent::__construct(201, '我的文集可添加的文章');
    }
    /**
     * “我”可能以1种角色看到我的：
     * 1. 用户。
     *  可以看到除了已包含在本文集的文章之外的所有自己的文集和收藏的文集。
     *
     * @param albumid 文集编号
     * albumid.available[1-5]
     * albumid.controllable[31]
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
        // 我的文集
        $uids = Auth::user()->users()->pluck('uuid');
        $articles = Article::with(['categories'=>function($query){
            $query->where('type', 'category');
        }, 'creators'])->select([
            'id',
            'title',
            'createtime',
            'modifytime'
        ])
        ->where('isdeleted', 'n')
        ->whereIn('creatoruuid', $uids)
        ->orderByDesc('modifytime')->get();

        $articles->each(function ($item, $key) {
            $item['isMine'] = true;
            return $item;
        });
        // 收藏文章
        $collectArticles = Article::whereHas('favorites', function ($query) {
            $query->where('creatoruuid', Auth::user()->uuid);
        })->get();
        $collectArticles->each(function ($item, $key) {
            $item['isMine'] = false;
            return $item;
        });
        // 连接
        $articles = $articles->push($collectArticles)->flatten();
        // 文集内包含的文章（需要排除）
        $includeArticlesIds = Category::find($req->albumid)->articles()->pluck('articleid')->toArray();
        $articles = $articles->whereNotIn('id', $includeArticlesIds)->values()->all();
        if (count($articles) != 0) {
            return $this->respond_process(
                200,
                '获取文章成功！',
                'success',
                $articles,
                ['albumid']
            );
        } else {
            return $this->respond_process(
                201,
                '没有匹配的文章记录！',
                'warning',
                [],
                ['albumid']
            );
        }
    }

    private function action_validate(Request $req)
    {
        // albumid.available
        if ($res = $this->validate_albumid_available($req)) {
            return $res;
        }
        // albumid.controllable
        if ($res = $this->validate_albumid_controllable($req)) {
            return $res;
        }
        // 通过验证
        return false;
    }
}
