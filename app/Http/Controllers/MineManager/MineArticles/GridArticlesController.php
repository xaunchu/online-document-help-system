<?php

namespace App\Http\Controllers\MineManager\MineArticles;

use App\Http\Controllers\MineManager\ModuleMineManagerController;
use Illuminate\Http\Request;
use App\Models\Article;
use Illuminate\Support\Facades\Auth;

class GridArticlesController extends ModuleMineManagerController
{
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
        $articles = Article::select([
            'id',
            'title',
            'createtime',
            'modifytime',
            'status',
            'creatoruuid',
        ])->where([
            ['isdeleted', 'n'],
            ['creatoruuid', Auth::user()->uuid],
        ]);
        $articles = querykeywords($articles, ['title'], $req->keywords)
            ->orderByDesc('modifytime')
            ->get()
            ->map(function ($article) {
                $a = json_decode(json_encode($article));
                $a->isMine = $article->creatoruuid == Auth::user()->uuid;
                $a->isAlbum = false;
                return $a;
            });
        // 收藏文章
        // $collectArticles = Article::select([
        //     'id',
        //     'title',
        //     'createtime',
        //     'modifytime',
        //     'status'
        // ])
        //     ->whereHas('favorites', function ($query) {
        //         $query->where('creatoruuid', Auth::user()->uuid);
        //     })->get();
        // $collectArticles->each(function ($item, $key) {
        //     $item['isMine'] = false;
        //     return $item;
        // });
        // 连接
        // $articles = $articles->push($collectArticles)->flatten();

        return  $this->respond_success(
            200,
            '获取文章成功！',
            [
                "articles" => $articles,
            ]
        )();
    }

    private function action_validate(Request $req)
    {
        // 通过验证
        return false;
    }
}
