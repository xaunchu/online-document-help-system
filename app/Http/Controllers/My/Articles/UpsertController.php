<?php

namespace App\Http\Controllers\My\Articles;

use App\Http\Controllers\My\ModuleMyController;
use Illuminate\Http\Request;
use App\Models\Article;
use GResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;

class UpsertController extends ModuleMyController
{
  public function __construct()
  {
    parent::__construct(201, '添加修改文章');
  }
  private function common_validate(Request $req): GResponse
  {
    // articleid:需要判断是否传入。未传入：表示添加文章；传入：表示修改，只有作者自己可以修改。
    // validate_articles_id 
    // validate_articleById

    // 通过验证
    return $this->respond_success(0, '通过验证！');
  }
  private function can_validate(Request $req): GResponse
  {
    $gres = $this->common_validate($req);
    if (!$gres->issuccess()) return $gres;

    // 通过验证
    return $this->respond_success(0, '通过验证！');
  }
  public function can(Request $req): Response
  {
    // <200
    $gres = $this->can_validate($req);
    if (!$gres->issuccess()) return $gres();

    // >=200
    return $this->respond_success(
      200,
      '检测是否有权修改文章成功！',
      [
        'can' => true,
        'mediaurl' => Article::find($req->articleid)->mediaurl(),
      ]
    )();
  }

  private function form_validate(Request $req): GResponse
  {
    $gres = $this->common_validate($req);
    if (!$gres->issuccess()) return $gres;

    // 通过验证
    return $this->respond_success(0, '通过验证！');
  }
  public function form(Request $req): Response
  {
    // <200
    $gres = $this->form_validate($req);
    if (!$gres->issuccess()) return $gres();

    // >=200
    $article = Article::find($req->articleid);
    $article->mediaurl = $article->mediaurl();
    return $this->respond_success(
      200,
      '获取文章原始信息成功！',
      [
        'article' => $article,
      ]
    )();
  }

  private function action_validate(Request $req): GResponse
  {
    $gres = $this->common_validate($req);
    if (!$gres->issuccess()) return $gres;

    // articleid
    // title
    // content

    // 通过验证
    return $this->respond_success(0, '通过验证！');
  }
  public function action(Request $req): Response
  {
    // <200
    $gres = $this->action_validate($req);
    if (!$gres->issuccess()) return $gres();

    // >=200
    if ($req->articleid) {
      $article = Article::find($req->articleid);
    } else {
      $article = new Article();
      $article->adminuid = Auth::id();
      $article->islocked = 'n';
      $article->ispublic = 'y';
      $article->creatoruuid = Auth::user()->uuid;
      $article->createtime = time();
    }
    $article->title = $req->title;
    $article->content = $req->content;
    $article->status = 'editing';
    $article->modifieruuid = Auth::user()->uuid;
    $article->modifytime = time();
    $success = $article->save();

    if ($success) {
      return $this->respond_success(
        200,
        '文章保存成功',
        [
          'article' => [
            'id' => $article->id,
            'title' => $article->title,
            'content' => $article->content,
            'modifytime' => $article->modifytime,
            'mediaurl' => $article->mediaurl(),
          ],
        ]
      )();
    } else {
      return $this->respond_error(201, '文章保存失败')();
    }
  }
}
