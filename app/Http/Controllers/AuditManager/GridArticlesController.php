<?php

namespace App\Http\Controllers\AuditManager;

use App\Models\Article;
use Illuminate\Http\Request;

class GridArticlesController extends ModuleAuditManagerController
{
    /**
     * Class constructor.
     */
    public function __construct()
    {
        parent::__construct(102, '最新文章列表');
    }
    public function action_confirmed(Request $req)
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
        ])
            ->where([
                ['isdeleted', 'n'],
                ['status', 'confirmed'],
            ])
            ->orderBy('createtime', 'desc')
            ->limit(20)
            ->get();
        return $this->respond_process(
            200,
            '获取最新文章成功！',
            'success',
            $articles
        );
    }
    public function action_reedited(Request $req)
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
    public function action_rejected(Request $req)
    {
        // <200
        if ($res = $this->action_validate($req)) {
            return $res;
        }

        // >=200
        $articles = Article::withCount('likes')
            ->where([
                ['isdeleted', 'n'],
                ['status', 'confirmed'],
            ])
            ->orderBy('likes_count', 'desc')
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
    public function action_applied(Request $req)
    {
        // <200
        if ($res = $this->action_validate($req)) {
            return $res;
        }

        // >=200
        $articles = Article::withCount('clicks')
            ->where([
                ['isdeleted', 'n'],
                ['status', 'confirmed'],
            ])
            ->orderBy('clicks_count', 'desc')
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
