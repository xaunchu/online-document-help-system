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
    // articleid

    // 通过验证
    return $this->respond_success(0, '通过验证！');
  }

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
        'adminrealname' => $article->admin->realname,   // 作者
        'createtime' => $article->createtime,           // 创建时间
        'modifytime' => $article->modifytime,           // 最后修改时间
        'clicks' => $article->clicks->count(),        // 点击数
        'clicked' => Auth::check() ? $article->clicks->where('creatoruuid', Auth::user()->uuid)->isNotEmpty() : false, // 我是否点击了
        'comments' => $article->comments->count(),    // 评论数
        'commented' => Auth::check() ? $article->comments->where('creatoruuid', Auth::user()->uuid)->isNotEmpty() : false, // 我是否评论过
        'favorites' => $article->favorites->count(),  // 收藏数
        'favorited' => Auth::check() ? $article->favorites->where('creatoruuid', Auth::user()->uuid)->isNotEmpty() : false, // 我是否评论过
        'likes' => $article->likes->count(),          // 点赞数
        'liked' => Auth::check() ? $article->likes->where('creatoruuid', Auth::user()->uuid)->isNotEmpty() : false, // 我是否评论过
        'cites' => $article->categories->where('type', 'album')->count(),
      ]
    )();
  }
}
