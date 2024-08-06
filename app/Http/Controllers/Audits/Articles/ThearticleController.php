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
    $article->content = $article->htmlContent();
    return $this->respond_success(
      200,
      '获取文章信息成功！',
      [
        'article' => $article,
      ]
    )();
  }
}
