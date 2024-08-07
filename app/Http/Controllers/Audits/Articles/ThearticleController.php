<?php

namespace App\Http\Controllers\Audits\Articles;

use App\Http\Controllers\Audits\ModuleAuditsController;
use App\Models\Article;
use GResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class ThearticleController extends ModuleAuditsController
{
  public function __construct()
  {
    parent::__construct(109, '文章内容');
  }
  private function action_validate(Request $req): GResponse
  {
    // 通过验证
    return $this->respond_success(0, '通过验证！');
  }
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
        'article' => [
          'id' => $article->id,
          'title' => $article->title,
          'content' => $article->htmlContent(),
          'status' => $article->status,
          'statusname' => Article::statuses[$article->status],
          'adminuid' => $article->adminuid,
          'adminname' => $article->admin->name,
          'adminrealname' => $article->admin->realname,
          'tagzhname' => $article->admin->tagzhname,
          'createtime' => $article->createtime,
          'modifytime' => $article->modifytime,
          'clicks' => $article->clicks->count(),
          'comments' => $article->comments->count(),
          'favorites' => $article->favorites->count(),
          'likes' => $article->likes->count(),
          'cites' => $article->categories->where('type', 'album')->count(),
        ],
      ]
    )();
  }
}
