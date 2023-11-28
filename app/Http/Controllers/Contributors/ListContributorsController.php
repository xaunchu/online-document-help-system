<?php

namespace App\Http\Controllers\Contributors;

use App\Models\Article;
use App\Models\Attachment;
use GResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;
use stdClass;

class ListContributorsController extends ModuleContributorsController
{
    public function __construct()
    {
        parent::__construct(101, '贡献人员列表');
    }
    public function action(Request $req): Response
    {
        // <200
        $gres = $this->action_validate($req);
        if (!$gres->issuccess()) return $gres();

        // >=200
        $articles = Article::where([
            // clientsystemname | year | title | subtitle
            ['title', 'LIKE', $req->clientsystemname . '|%|%|%'],
            ['status', 'confirmed'],
            ['isdeleted', 'n'],
        ])->get()
            ->map(function ($article) {
                $a = new stdClass();
                $a->id = $article->id;
                list(, $a->year, $a->title, $a->subtitle) = explode('|', $article->title);
                $avatar = Attachment::where([
                    ['articleid', $article->id],
                    ['name', 'avatar'],
                ])->first();
                $a->avatar = $avatar ? ($article->mediaurl() . '/' . $avatar->filename()) : '';
                return $a;
            });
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
