<?php

namespace App\Http\Controllers\My\Articles\Attachments;

use App\Http\Controllers\General\Attachments\ImageController;
use App\Http\Controllers\My\Articles\ModuleMyArticlesController;
use App\Models\Artaudit;
use Illuminate\Http\Request;
use App\Models\Article;
use App\Models\Attachment;
use GResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;
use stdClass;

class ModifyController extends ModuleMyArticlesController
{
  public function __construct()
  {
    parent::__construct(221, '修改附件名称');
  }
  private function common_validate(Request $req): GResponse
  {
    // attachmentid:必须传入
    $attachment = Attachment::find($req->attachmentid);
    // 通过验证
    return $this
      ->respond_success(0, '通过验证！')
      ->setLoad('attachment', $attachment);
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
      '检测是否有权修改附件名称成功！',
      [
        'can' => true,
      ]
    )();
  }

  private function form_validate(Request $req): GResponse
  {
    $gres = $this->common_validate($req);
    if (!$gres->issuccess()) return $gres;

    // 通过验证
    return $gres;
  }
  public function form(Request $req): Response
  {
    // <200
    $gres = $this->form_validate($req);
    if (!$gres->issuccess()) return $gres();

    // >=200
    return $this->respond_success(
      200,
      '获取修改附件名称表单成功！',
      [
        'name' => $gres->getLoad('attachment')->name,
      ]
    )();
  }

  private function action_validate(Request $req): GResponse
  {
    $gres0 = $this->common_validate($req);
    if (!$gres0->issuccess()) return $gres0;

    // name
    if (strlen(trim($req->name)) == 0) {
      return $this->respond_err(103, '标题不能空！');
    }

    // 通过验证
    return $gres0;
  }
  public function action(Request $req): Response
  {
    // <200
    $gres = $this->action_validate($req);
    if (!$gres->issuccess()) return $gres();

    // >=200
    $attachment = $gres->getLoad('attachment');
    $attachment->name = $req->name;
    $attachment->modifieruuid = Auth::user()->uuid;
    $attachment->modifytime = time();
    if ($attachment->save()) {
      return $this->respond_success(
        200,
        '修改附件名称成功！',
        [
          'attachment' => [
            'id' => $attachment->id,
            'value' => $attachment->name,
          ],
        ]
      )();
    } else {
      return $this->respond_error(201, '修改附件名称失败！')();
    }
  }
}
