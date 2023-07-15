<?php

namespace App\Http\Controllers\MineManager\MineArticles;

use App\Http\Controllers\MineManager\ModuleMineManagerController;
use Illuminate\Http\Request;
use App\Models\Article;
use App\Models\Category;
use App\Models\Catarticle;
use Illuminate\Support\Facades\Auth;

class InsertArticleController extends ModuleMineManagerController
{
    /** 构造函数
     */
    public function __construct()
    {
        parent::__construct(201, '添加文章');
    }
    private function common_validate(Request $req)
    {
        // 通过验证
        return false;
    }
    public function can(Request $req)
    {
        // <200
        if ($res = $this->can_validate($req)) {
            return $res;
        }

        // >=200
        return $this->respond_process(
            200,
            '有权添加文章！',
            'success',
            true
        );
    }
    private function can_validate(Request $req)
    {
        if ($res = $this->common_validate($req)) {
            return $res;
        }
        // 通过验证
        return false;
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
        $articleids = $req->articleids;
        $categoryids = $req->categoryids;
        $success = Article::where('id', $articleids)
            ->update([
                'status' => 2,
                'modifytime' => time(),
                'modifieruuid' => Auth::user()->uuid
            ]);

        $catarticle = new Catarticle();
        $catarticle->categoryid = $categoryids;
        $catarticle->articleid = $articleids;
        $catarticle->createtime = time();
        $catarticle->rank = 0;
        $catarticle->save();

        if ($success) {
            return $this->respond_process(
                200,
                '文章提交成功！',
                'success',
                [
                    'article' => [
                        'id' => $articles->id,
                        'title' => $articles->title,
                        'content' => $articles->content,
                        'creatoruuid' => $articles->creatoruuid,
                        'createtime' => $articles->createtime,
                        'modifieruuid' => $articles->modifieruuid,
                        'modifytime' => $articles->modifytime,
                    ],
                ],
                []
            );
        } else {
            return $this->respond_process(
                201,
                '文章提交失败！',
                'warning',
                [],
                []
            );
        }
    }

    private function action_validate(Request $req)
    {
        // 通过验证
        return false;
    }
}
