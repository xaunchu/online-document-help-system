<?php

namespace App\Http\Controllers\DiscoveryManager;

use App\Models\Article;
use GResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;

class GridArticlesLatestController extends ModuleDiscoveryManagerController
{
    public function __construct()
    {
        parent::__construct(102, '最新文章列表');
    }
    public function action(Request $req): Response
    {
        // <200
        $gres = $this->action_validate($req);
        if (!$gres->issuccess()) return $gres();

        // >=200
        $articles = Article::select([
            'id',
            'title',
            DB::raw('false AS isalbum'),
            'createtime',
            'modifytime',
        ])->where([
            ['isdeleted', 'n'],
            ['status', 'confirmed'],
        ]);
        $articles = querykeywords($articles, ['title'], $req->keywords)
            ->orderBy('modifytime', 'desc')
            ->limit(100)
            ->get();
        return $this->respond_success(
            200,
            '获取最新文章成功！',
            [
                'articles' => $articles,
            ]
        )();
    }
    private function action_validate(Request $req): GResponse
    {
        // 通过验证
        return $this->respond_success(0, '通过验证！');
    }
}
