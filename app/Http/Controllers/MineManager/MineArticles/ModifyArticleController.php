<?php

namespace App\Http\Controllers\MineManager\MineArticles;

use App\Http\Controllers\MineManager\ModuleMineManagerController;
use Illuminate\Http\Request;
use App\Models\Article;
use GResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;

class ModifyArticleController extends ModuleMineManagerController
{
  public function __construct()
  {
    parent::__construct(201, '修改文章');
  }
  private function common_validate(Request $req): GResponse
  {
    // articleid
    $article = Article::find($req->articleid);
    if ($article->creatoruuid != Auth::user()->uuid) {
      return $this->respond_error(101, '只有作者本人可以修改！');
    }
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
        "can" => true,
      ]
    )();
  }
  private function can_validate(Request $req): GResponse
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
      '获取文章原始信息成功！',
      [
        'title' => $article->title,
        'content' => $article->content,
        'mediapath' => $article->mediapath(),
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
  /**
   * “我”可能以1种角色提交：
   * 1. 用户。
   *  可以提交文章为自己的文章。
   * @param articleid 文章编号，可为空
   *  不为空时为修改
   *  articleid.available[1-6]
   *  articleid.controllable[31]
   * @param title 文章标题
   *  title.available[1-3]
   * @param content 文章内容
   *  content.available[1-2]
   * @return Mix 结果。
   *  200. 获取文章信息成功。
   */
  public function action(Request $req): Response
  {
    // <200
    $gres = $this->action_validate($req);
    if (!$gres->issuccess()) return $gres();

    // >=200
    $article = Article::find($req->articleid);
    $article->content = $req->content;
    $article->title = $req->title;
    $article->modifieruuid = Auth::user()->uuid;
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
            'creatoruuid' => $article->creatoruuid,
            'createtime' => $article->createtime,
            'modifieruuid' => $article->modifieruuid,
            'modifytime' => $article->modifytime,
          ],
        ]
      )();
    } else {
      return $this->respond_error(201, '文章保存失败')();
    }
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

  /**
   * “我”可能以1种角色获取文章内容：
   * 1. 用户。
   *  可以获取自己的文章。
   * @param articleid 文章编号，可为空
   *  不为空时为修改
   *  articleid.available[1-6]
   *  articleid.controllable[31]
   *
   * @return Mix 结果。
   *  200. 获取文章信息成功。
   */
  public function original(Request $req): Response
  {
    // <200
    $gres = $this->original_validate($req);
    if (!$gres->issuccess()) return $gres();

    // >=200
    $article = Article::find($req->articleid);
    $success = true;
    if ($success) {
      return $this->respond_success(
        200,
        '文章内容获取成功！',
        [
          'articleid' => $article->id,
          'title' => $article->title,
          'createtime' => $article->createtime,
          'content' => $article->content,
          'preview' => $article->htmlContent(),
        ]
      )();
    } else {
      return $this->respond_error(201, '文章内容获取失败！')();
    }
  }

  private function original_validate(Request $req): GResponse
  {
    // articleid

    // 通过验证
    return $this->respond_success(0, '通过验证！');
  }
}
