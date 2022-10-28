<?php

namespace App\Http\Controllers\AuditManager;

use App\Models\Artclick;
use App\Models\Article;
use Illuminate\Http\Request;

class GridArticlesappliedController extends ModuleAuditManagerController
{
    /**
     * Class constructor.
     */
    public function __construct()
    {
        parent::__construct(102, '正在审核文章');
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
                ['status', 'applied'],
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
            '获取正在审核文章成功！',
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
