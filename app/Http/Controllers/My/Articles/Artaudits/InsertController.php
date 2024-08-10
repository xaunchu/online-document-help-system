<?php

namespace App\Http\Controllers\My\Articles\Artaudits;

use App\Http\Controllers\My\Articles\ModuleMyArticlesController;
use App\Models\Artaudit;
use App\Models\Article;
use GResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Throwable;

class InsertController extends ModuleMyArticlesController
{
  public function __construct()
  {
    parent::__construct(311, "我的文章处置");
  }
  private function common_validate(Request $req): GResponse
  {
    // articleid

    // 通过验证
    return $this->respond_success(0, '通过验证！');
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
    return $this->respond_success(
      200,
      '获取文章处置表单成功！',
      [
        'article' => [
          'status' => $article->status,
          'statusname' => Article::statuses[$article->status],
        ],
      ]
    )();
  }
  private function action_validate(Request $req): GResponse
  {
    $article = Article::find($req->articleid);
    // 101[error]文章被拒绝，状态无法改变！
    if ($article->status == 'rejected') {
      return $this->respond_error(101, '文章被拒绝，状态无法改变！');
    }
    // 102[error]文章被锁定，状态无法改变！
    if ($article->islocked == 'y') {
      return $this->respond_error(102, '文章被锁定，状态无法改变！');
    }
    // content
    // $gres = $this->validate_articles_content($req);
    // if (!$gres->issuccess()) return $gres;

    // 通过验证
    return $this
      ->respond_success(0, '通过验证！')
      ->setLoad('article', $article);
  }
  public function action(Request $req): Response
  {
    $gres = $this->action_validate($req);
    if (!$gres->issuccess()) return $gres();

    $article = $gres->getLoad('article');
    if (in_array($article->status, ['reediting', 'editing'])) {
      $article->status = 'applied';
    } else { // 原状态为 applied, confirmed
      $article->status = 'editing';
    }
    $article->modifieruuid = Auth::user()->uuid;
    $article->modifytime = time();

    DB::beginTransaction();
    try {
      $success = $article->save();
      if (!$success) throw new Throwable("处置文章失败！"); // 将跳转到catch
      $artaudit = new Artaudit();
      $artaudit->articleid = $req->articleid;
      $artaudit->content = $req->content;
      $artaudit->status = $article->status;
      $artaudit->creatoruuid = Auth::user()->uuid;
      $artaudit->createtime = time();
      $success = $artaudit->save();
      if (!$success) throw new Throwable("添加处置日志时失败！");
      DB::commit(); // 提交
      return $this->respond_success(
        200,
        '文章处理成功！',
        [
          'artaudit' => [
            'id' => $artaudit->id,
            'status' => $artaudit->status,
            'statusname' => Artaudit::statuses[$artaudit->status],
            'content' => $artaudit->content,
            'creatorrealname' => $artaudit->creators->first()->realname,
            'createtime' => $artaudit->createtime,
          ]
        ]
      )();
    } catch (Throwable $e) {
      DB::rollback();
      return $this->respond_error(201, '文章处理失败！')();
    }
  }
}
