<?php

namespace App\Http\Controllers\Dashboard\Articles;

use App\Http\Controllers\Dashboard\ModuleDashboardController;
use App\Models\Artclick;
use App\Models\Article;
use GResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;

class ThearticleController extends ModuleDashboardController
{
  public function __construct()
  {
    parent::__construct(102, '文章内容');
  }
  private function action_validate(Request $req): GResponse
  {
    // 通过验证
    return $this->respond_success(0, '通过验证！');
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
    if (Auth::check()) {
      $artclicks = Artclick::where([
        ['articleid', $req->articleid],
        ['creatoruuid', Auth::user()->uuid],
      ])->get();
      if ($artclicks->isEmpty()) {
        $artclick = new Artclick();
        $artclick->articleid = $req->articleid;
        $artclick->creatoruuid = Auth::user()->uuid;
        $artclick->createtime = time();
        $artclick->modifytime = time();
        $artclick->save();
      } else {
        $artclick = $artclicks->first();
        $artclick->modifytime = time();
        $artclick->save();
      }
    }
    $article = Article::find($req->articleid);
    return $this->respond_success(
      200,
      '获取文章信息成功！',
      [
        'id' => $article->id,
        'title' => $article->title,
        'content' => $article->htmlContent(),
        'adminrealname' => $article->admin->realname,
        'createtime' => $article->createtime,
        'modifytime' => $article->modifytime,
        'clicks' => $article->clicks()->count(),
        'comments' => $article->comments()->count(),
        'favorites' => $article->favorites()->count(),
        'likes' => $article->likes()->count(),
        'cites' => $article->categories()->where('type', 'album')->count(),
      ]
    )();
  }
}
