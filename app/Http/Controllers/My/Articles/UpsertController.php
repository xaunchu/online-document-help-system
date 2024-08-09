<?php

namespace App\Http\Controllers\My\Articles;

use App\Http\Controllers\My\ModuleMyController;
use App\Models\Artaudit;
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
    // articleid:必须传入
    // $gres=$this->validate_articles_id($req);
    // if(!$gres->issuccess())return $gres;
    if ($req->articleid == 0) {
      $article = null;
    } else {
      // $gres=$this->validate_articleById($req->articleid,collect([
      //   self::articles1_AdminuidMe_is,
      //   self::articles1_IsdeletedN_n, 
      //   self::articles1_StatusRejected_isnt,
      // ]));
      // if(!$gres->issuccess())return $gres;

      // ...
      $article = Article::find($req->articleid);
      if (empty($article) || $article->adminuid != Auth::id()) {
        return $this->respond_error(999, '文章不存在或都您不是文章作者！');
      }
      // 101[error]修改的文章被锁定，当前状态不能编辑！
      if ($article->islocked == 'y' && !in_array($article->status, ['editing', 'reediting'])) {
        return $this->respond_error(101, '修改的文章被锁定，当前状态不能编辑！');
      }
    }
    // 通过验证
    return $this
      ->respond_success(0, '通过验证！')
      ->setLoad('article', $article);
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
      ]
    )();
  }

  private function form_validate(Request $req): GResponse
  {
    $gres = $this->common_validate($req);
    if (!$gres->issuccess()) return $gres;

    // 102[warning]文章不存在！
    if ($req->articleid == 0) {
      return $this->respond_warning(102, '文章不存在！');
    }

    // 通过验证
    return $this
      ->respond_success(0, '通过验证！')
      ->setLoad('article', $gres->getLoad('article'));
  }
  public function form(Request $req): Response
  {
    // <200
    $gres = $this->form_validate($req);
    if (!$gres->issuccess()) return $gres();

    // >=200
    return $this->respond_success(
      200,
      '获取文章原始信息成功！',
      [
        'title' => $gres->getLoad('article')->title,
        'content' => $gres->getLoad('article')->htmlContent(),
        'mediaurl' => $gres->getLoad('article')->mediaurl(),
      ]
    )();
  }

  private function action_validate(Request $req): GResponse
  {
    $gres = $this->common_validate($req);
    if (!$gres->issuccess()) return $gres;

    // 103[error]   
    if (strlen(trim($req->title)) == 0) {
      return $this->respond_err(103, '标题不能空！');
    }

    // 通过验证
    return $this
      ->respond_success(0, '通过验证！')
      ->setLoad('article', $req->articleid == 0 ? 0 : $gres->getLoad('article'));
  }
  public function action(Request $req): Response
  {
    // <200
    $gres = $this->action_validate($req);
    if (!$gres->issuccess()) return $gres();

    // >=200
    if ($req->articleid == 0) {
      $article = new Article();
      $article->adminuid = Auth::id();
      $article->islocked = 'n';
      $article->ispublic = 'y';
      $article->status = 'editing';
      $article->creatoruuid = Auth::user()->uuid;
      $article->createtime = time();
    } else {
      $article = $gres->getLoad('article');
    }
    $article->title = $req->title;
    $article->content = $req->content;
    if ($req->articleid > 0 && $article->status != 'editing') {
      // 当原来的状态不是“编辑中”时，在审核表中留下记录
      $article->status = 'editing';
      $artaudit = new Artaudit();
      $artaudit->articleid = $article->id;
      $artaudit->status = 'editing';
      $artaudit->creatoruuid = Auth::user()->uuid;
      $artaudit->createtime = time();
      $artaudit->save();
    }
    $article->modifieruuid = Auth::user()->uuid;
    $article->modifytime = time();
    $success = $article->save();

    if ($success) {
      return $this->respond_success(
        200,
        '添加或修改我的文章成功！',
        [
          'article' => [
            'id' => $article->id,
            'title' => $article->title,
            'status' => $article->status,
            'statusname' => Article::statuses[$article->status],
            'createtime' => $article->createtime,
            'modifytime' => $article->modifytime,
            'mediaurl' => $article->mediaurl(),
          ],
        ]
      )();
    } else {
      return $this->respond_error(201, '添加或修改我的文章失败！')();
    }
  }
}
