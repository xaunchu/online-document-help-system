<?php

namespace App\Http\Controllers\AuditManager;

use App\Models\Article;
use GResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class GridArticlesController extends ModuleAuditManagerController
{
    public function __construct()
    {
        parent::__construct(102, '待审批文章列表');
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
            'status',
            'modifytime',
        ])
            ->where([
                ['isdeleted', 'n'],
                ['status', '!=', 'editing'],
                ['status', '!=', 'reediting'],
            ])
            ->orderBy('modifytime', 'asc')
            ->limit(20)
            ->get();
        return $this->respond_success(
            200,
            '获取待审批文章成功！',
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
