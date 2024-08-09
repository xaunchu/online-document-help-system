<?php

namespace App\Http\Controllers\My\Articles;

use App\Http\Controllers\My\ModuleMyController;
use App\Models\Artclick;
use App\Models\Article;
use GResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;

class ThearticleController extends ModuleMyController
{
  public function __construct()
  {
    parent::__construct(102, '文章内容');
  }
  private function action_validate(Request $req): GResponse
  {
    // articleid
    // $gres=$this->validate_articles_id($req);
    // if(!$gres->issuccess())return $gres;
    // $gres=$this->validate_articleById($req->articleid,collect([
    //   self::$articles11_existent,
    //   self::$articles1_AdminuidMe_is,
    //   self::$articles1_IsdeletedN_is,
    // ]));
    // if(!$gres->issuccess())return $gres;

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
        'id' => $article->id,
        'title' => $article->title,
        'content' => $article->htmlContent(),
        'adminrealname' => $article->admin->realname,   // 作者
        'createtime' => $article->createtime,           // 创建时间
        'modifytime' => $article->modifytime,           // 最后修改时间
        'clicks' => $article->clicks->count(),        // 点击数
        'comments' => $article->comments->count(),    // 评论数
        'favorites' => $article->favorites->count(),  // 收藏数
        'likes' => $article->likes->count(),          // 点赞数
        'cites' => $article->categories->where('type', 'album')->count(), // 引用数
        'keywords' => $article->keywords->count(), // 关键字数
        'status' => $article->status,
        'statusname' => Article::statuses[$article->status],
      ]
    )();
  }
}
