<?php

namespace App\Http\Controllers\Dashboard\Articles;

use App\Http\Controllers\Dashboard\ModuleDashboardController;
use App\Http\Controllers\General\Attachments\ImageController;
use App\Models\Artclick;
use App\Models\Article;
use App\Models\Attachment;
use GResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;
use stdClass;

class ThearticleController extends ModuleDashboardController
{
  public function __construct()
  {
    parent::__construct(102, '文章内容');
  }
  private function common_validate(Request $req): GResponse
  {
    // articleid
    $gres = $this->validate_articles_id($req);
    if (!$gres->issuccess()) return $gres;
    $gres = $this->validate_articleById($req->articleid, collect([
      self::$articles11_existent,
      self::$articles1_IsdeletedY_isnt,
      self::$articles1_StatusConfirmed_is,
    ]));
    if (!$gres->issuccess()) return $gres;
    // 通过验证
    return $this->respond_success(0, '通过验证！');
  }
  private function images_validate(Request $req): GResponse
  {
    $gres = $this->common_validate($req);
    if (!$gres->issuccess()) return $gres;

    // needs
    // 101[error]图片需求信息不能空！（传入参数，且非空）
    if (!$req->has('needs') || empty($req->needs)) {
      return $this->respond_warning(101, '图片需求信息不能空！');
    }
    // 102[error]图片需求信息必须是数组！
    if (!is_array($req->needs)) {
      return $this->respond_error(102, '图片需求信息必须是数组！');
    }
    // 103[error]所有图片需求都必须包含图片编号！
    if (collect($req->needs)->contains(function ($need) {
      return !isset($need['id']);
    })) {
      return $this->respond_error(103, '所有图片需求都必须包含图片编号！');
    }
    // 104[error]所有图片需求都必须包含原始字符串！
    if (collect($req->needs)->contains(function ($need) {
      return !isset($need['str']);
    })) {
      return $this->respond_error(104, '所有图片需求都必须包含原始字符串！');
    }
    // 105[error]部分图片需求的规格不合法！
    if (collect($req->needs)->contains(function ($need) {
      return isset($need['size']) && !in_array($need['size'], ImageController::$sizes);
    })) {
      return $this->respond_error(105, '部分图片需求的规格不合法！');
    }
    $needs = collect($req->needs)->map(function ($need) {
      $n = new stdClass();
      $n->id = $need['id'];
      $n->size = $need['size'] ?? 'large';
      $n->str = $need['str'];
      return $n;
    });
    // *** 构造图片编号数组验证
    // 106[error]所有图片必须是当前文章中的！
    if (Attachment::whereIn('id', $needs->pluck('id'))
      ->where('articleid', '<>', $req->articleid)
      ->exists()
    ) {
      return $this->respond_error(106, '所有图片必须是当前文章中的！');
    }

    // 通过验证
    return $this->respond_success(0, '通过验证！')
      ->setLoad('needs', $needs);
  }
  public function images(Request $req): Response
  {
    // <200
    $gres = $this->images_validate($req);
    if (!$gres->issuccess()) return $gres();

    // >=200
    $attachments = Attachment::find($gres->getLoad('needs')->pluck('id'));
    $attachments = $attachments->pluck('id')->combine($attachments);
    $images = $gres->getLoad('needs')->each(function ($need) use ($attachments) {
      $attachment = $attachments->get($need->id);
      if (!$attachment) return;
      $need->name = $attachment->name;
      $need->url = $attachment->renewImage5minute($need->size);
    })->values();
    return $this->respond_success(
      200,
      '获取文章图片成功！',
      [
        "images" => $images,
      ]
    )();
  }

  private function action_validate(Request $req): GResponse
  {
    $gres = $this->common_validate($req);
    if (!$gres->issuccess()) return $gres;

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
    $article->increment('plainclicks');
    return $this->respond_success(
      200,
      '获取文章信息成功！',
      [
        'id' => $article->id,
        'title' => $article->title,
        'content' => $article->htmlContent(),
        'adminrealname' => $article->admin->realname, // 作者
        'createtime' => $article->createtime,         // 创建时间
        'modifytime' => $article->modifytime,         // 最后修改时间
        'clicks' => $article->clicks->count(),        // 点击数
        'plainclicks' => $article->plainclicks,       // 匿名点击数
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
