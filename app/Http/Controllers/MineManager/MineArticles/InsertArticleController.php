<?php

namespace App\Http\Controllers\MineManager\MineArticles;

use App\Http\Controllers\MineManager\ModuleMineManagerController;
use Illuminate\Http\Request;
use App\Models\Article;
use GResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;

class InsertArticleController extends ModuleMineManagerController
{
    public function __construct()
    {
        parent::__construct(201, '添加文章');
    }
    private function common_validate(Request $req): GResponse
    {
        // 通过验证
        return $this->respond_success(0, '通过验证！');
    }
    public function can(Request $req): Response
    {
        // <200
        $gres = $this->can_validate($req);
        if (!$gres->issuccess()) return $gres();

        // >=200
        return $this->respond_success(
            200,
            '有权添加文章！',
            [
                'can' => true,
            ]
        )();
    }
    private function can_validate(Request $req): GResponse
    {
        $gres = $this->common_validate($req);
        if (!$gres->issuccess()) return $gres;

        // 通过验证
        return $this->respond_success(0, '通过验证！');
    }
    /**
     * “我”可能以1种角色提交：
     * 1. 用户。
     *  可以提交文章为自己的文章。
     *
     * @param title 文章标题
     *  title.available[1-3]
     * @param content 文章内容
     *  content.available[1-2]
     * @return Mix 结果。
     *  200. 获取文章信息成功。
     */
    public function action(Request $req): Response
    {
        // <200
        $gres = $this->action_validate($req);
        if (!$gres->issuccess()) return $gres();

        // >=200
        $article = new Article();
        $article->title = $req->title;
        $article->content = $req->content;
        $article->creatoruuid = Auth::user()->uuid;
        $article->createtime = time();
        $article->modifieruuid = Auth::user()->uuid;
        $article->modifytime = time();

        $success = $article->save();

        if ($success) {
            return $this->respond_success(
                200,
                '文章提交成功！',
                [
                    'article' => [
                        'id' => $article->id,
                        'title' => $article->title,
                        'content' => $article->content,
                        'creatoruuid' => $article->creatoruuid,
                        'createtime' => $article->createtime,
                        'modifieruuid' => $article->modifieruuid,
                        'modifytime' => $article->modifytime,
                        'mediaurl' => $article->mediaurl(),
                    ],
                ]
            )();
        } else {
            return $this->respond_error(201, '文章提交失败！')();
        }
    }

    private function action_validate(Request $req): GResponse
    {
        $gres = $this->common_validate($req);
        if (!$gres->issuccess()) return $gres;

        // 通过验证
        return $this->respond_success(0, '通过验证！');
    }
}
