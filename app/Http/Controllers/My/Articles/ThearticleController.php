<?php

namespace App\Http\Controllers\My\Articles;

use App\Http\Controllers\General\Attachments\ImageController;
use App\Http\Controllers\My\ModuleMyController;
use App\Models\Article;
use App\Models\Attachment;
use GResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class ThearticleController extends ModuleMyController
{
  public function __construct()
  {
    parent::__construct(102, '文章内容');
  }
  private function common_validate(Request $req)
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
  private function images_validate(Request $req): GResponse
  {
    $gres = $this->common_validate($req);
    if (!$gres->issuccess()) return $gres;

    // needs
    // 101[error]图片需求信息不能空！（传入参数，且非空）
    if (!$req->has('needs') || empty($req->needs)) {
      return $this->respond_error(101, '图片需求信息不能空！');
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
    // 104[error]部分图片需求的规格不合法！
    if (collect($req->needs)->contains(function ($need) {
      return isset($need['size']) && !in_array($need['size'], ImageController::$sizes);
    })) {
      return $this->respond_error(104, '部分图片需求的规格不合法！');
    }
    $needs = collect($req->needs)->map(function ($need) {
      return collect([
        'id' => $need['id'],
        'size' => $need['size'] ?? 'medium',
      ]);
    });
    $needs = $needs->pluck('id')->combine($needs);
    // *** 构造图片编号数组验证

    // 105[error]所有图片必须是当前文章中的！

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
    $needs = $gres->getLoad('needs');
    $attachments = Attachment::find($gres->getLoad('needs')->pluck('id'))->map(function (Attachment $attachment) use ($needs) {
      return [
        'id' => $attachment->id,
        'name' => $attachment->name,
        'url' => $attachment->renewImage5minute($needs->get($attachment->id)->get('size')),
      ];
    });
    return $this->respond_success(
      200,
      '获取文章图片成功！',
      [
        "attachments" => $attachments,
      ]
    )();
  }
}
