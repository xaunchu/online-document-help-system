<?php

namespace App\Http\Controllers\My\Articles;

use App\Http\Controllers\My\ModuleMyController;
use Illuminate\Http\Request;
use App\Models\Article;
use GResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;

class DatasetController extends ModuleMyController
{
  public function __construct()
  {
    parent::__construct(201, '我的文章');
  }
  private function action_validate(Request $req): GResponse
  {
    // 通过验证
    return $this->respond_success(0, '通过验证！');
  }
  /**
   * “我”可能以1种角色看到我的：
   * 1. 用户。
   *  可以看到自己的所有文章和自己收藏的所有文章。
   *
   * @return Mix 结果。
   *  200. 获取文章集合成功，且非空。
   */
  public function action(Request $req): Response
  {
    // <200
    $gres = $this->action_validate($req);
    if (!$gres->issuccess()) return $gres();

    // >=200
    $articles = Article::select([
      'id',
      'title',
      'modifytime',
      'status',
    ])->where([
      ['isdeleted', 'n'],
      ['creatoruuid', Auth::user()->uuid],
    ]);
    $articles = querykeywords($articles, ['title'], $req->keywords)
      ->orderByDesc('modifytime')
      ->get()
      ->map(function ($article) {
        $a = json_decode(json_encode($article));
        $a->isMine = $article->creatoruuid == Auth::user()->uuid;
        $a->isAlbum = false;
        return $a;
      });

    return  $this->respond_success(
      200,
      '获取文章成功！',
      [
        "articles" => $articles,
      ]
    )();
  }
}
