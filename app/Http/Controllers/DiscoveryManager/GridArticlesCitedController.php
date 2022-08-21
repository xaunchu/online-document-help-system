<?php

namespace App\Http\Controllers\DiscoveryManager;

use App\Models\Artclick;
use App\Models\Article;
use Illuminate\Http\Request;

class GridArticlesCitedController extends ModuleDiscoveryManagerController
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
        $articles = Article
            ::withCount(['categories as cites_count' => function ($query) {
                return $query->where('type', 'album');
            }])
            ->where([
                ['isdeleted', 'n'],
                ['status', 'confirmed'],
            ])
            ->orderBy('cites_count', 'desc')
            ->limit(20)
            // ->select([
            //     'id',
            //     'title',
            //     'createtime',
            // ])
            ->get();
        return $this->respond_process(
            200,
            '获取最新文章成功！',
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
