<?php

namespace App\Http\Controllers\MineManager\MineArticles;

use App\Http\Controllers\MineManager\ModuleMineManagerController;
use Illuminate\Http\Request;
use App\Models\Article;
use App\Models\Attachment;
use GResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;

class ModifyAttachmentNameController extends ModuleMineManagerController
{
  public function __construct()
  {
    parent::__construct(201, '修改附件名称');
  }
  private function common_validate(Request $req): GResponse
  {
    // attachmentid
    if (Attachment::find($req->attachmentid)->article->creatoruuid != Auth::user()->uuid) {
      return $this->respond_error(101, '只有文章作者有权修改附件名称！');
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
      '检测是否有权修改附件名称成功！',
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
  public function action(Request $req): Response
  {
    // <200
    $gres = $this->action_validate($req);
    if (!$gres->issuccess()) return $gres();

    // >=200
    $attachment = Attachment::find($req->attachmentid);
    $attachment->name = $req->name;
    $attachment->modifieruuid = Auth::user()->uuid;
    $attachment->modifytime = time();
    $success = $attachment->save();

    if ($success) {
      return $this->respond_success(200, '附件名称修改成功')();
    } else {
      return $this->respond_error(201, '附件名称修改失败')();
    }
  }

  private function action_validate(Request $req): GResponse
  {
    $gres = $this->common_validate($req);
    if (!$gres->issuccess()) return $gres;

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
