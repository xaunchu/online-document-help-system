<?php

namespace App\Http\Controllers\AuditManager;

use App\Models\Article;
use GResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;

class HtmlArticleController extends ModuleAuditManagerController
{
    /**
     * Class constructor.
     */
    public function __construct()
    {
        parent::__construct(109, '文章内容');
    }
    /**
     * 获取要查看的文章信息
     *
     * @param Integer $articleid 文章编号
     * @return Mix 结果。返回字段包括：
     *      1. articles.id
     *      2. articles.title
     *      3. articles.content
     *      4. articles.creatoruuid
     *      5. articles.creatorrealname
     *      6. articles.createtime
     *      7. likes - 点赞数
     *      8. cites - 引用数
     *      9. comments - 评论数
     */
    public function action(Request $req): Response
    {
        // <200
        $gres = $this->action_validate($req);
        if (!$gres->issuccess()) return $gres();

        // >=200
        $article = Article::find($req->articleid);
        return $this->respond_success(
            200,
            '获取文章信息成功！',
            [
                'id' => $article->id,
                'title' => $article->title,
                'content' => $article->htmlContent(),
                'creatoruuid' => $article->creatoruuid,
                'creatorrealname' => $article->creators->first()->realname,
                'createtime' => $article->createtime,
                'likes' => $article->likes()->count(),
                'cites' => $article->categories()->where('type', 'album')->count(),
                'comments' => $article->comments()->count(),
            ]
        )();
    }
    private function action_validate(Request $req): GResponse
    {
        // 通过验证
        return $this->respond_success(0, '通过验证！');
    }
}
