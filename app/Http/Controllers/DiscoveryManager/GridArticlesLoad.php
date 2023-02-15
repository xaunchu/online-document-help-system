<?php

namespace App\Http\Controllers\DiscoveryManager;

use App\Models\Article;
use Illuminate\Http\Request;

class GridArticlesLoad extends ModuleDiscoveryManagerController
{
    /**
     * Class constructor.
     */
    public function __construct()
    {
        parent::__construct(102, '最新文章列表');
    }
    public function action(Request $req)
    {
        // <200
        if ($res = $this->action_validate($req)) {
            return $res;
        }

        // >=200
        $flag = $req->criteria;
        $articles = Article::select([
            'id',
            'title',
            'createtime',
            ])
            ->where([
                ['isdeleted', 'n'],
                ['status', 'confirmed'],
            ])
            ->orderBy($flag, 'desc')
            ->limit(20)
            ->get();
        return $this->respond_process(
            200,
            '加载文章成功！',
            'success',
            $articles
        );
    }
    private function action_validate(Request $req)
    {
        // 通过验证
        return false;
    }
}
