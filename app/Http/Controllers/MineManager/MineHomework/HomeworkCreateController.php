<?php

namespace App\Http\Controllers\MineManager\MineHomework;

use App\Http\Controllers\MineManager\ModuleMineManagerController;
use App\Http\Controllers\Controller;
use App\Models\Article;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class HomeworkCreateController extends ModuleMineManagerController
{
    public function __construct()
    {
        parent::__construct(201, '保存文章');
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
    public function action(Request $req)
    {
        // <200
        // 验证 title 和 content
        if ($res = $this->action_validate($req)) {
            return $res;
        }

        // >=200
        $article = new Article();
        $article->creatoruuid = Auth::user()->uuid;
        $article->createtime = time();
        $article->content = $req->content;
        $article->title = $req->title;
        $article->modifieruuid = Auth::user()->uuid;
        $article->modifytime = time();
        $article->status = 'editing';
        $success = $article->save();

        if ($success) {
            return $this->respond_process(
                200,
                '文章保存成功！',
                'success',
                [
                    'article' => [
                        'id' => $article->id,
                        'title' => $article->title,
                        'content' => $article->content,
                        'creatoruuid' => $article->creatoruuid,
                        'createtime' => $article->createtime,
                        'modifieruuid' => $article->modifieruuid,
                        'modifytime' => $article->modifytime,
                    ],
                ],
                []
            );
        } else {
            return $this->respond_process(
                201,
                '文章保存失败！',
                'warning',
                [],
                []
            );
        }
    }
}