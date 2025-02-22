<?php

namespace App\Http\Controllers\My\Articles\Attachments;

use App\Http\Controllers\My\Articles\ModuleMyArticlesController;
use App\Models\Attachment;
use Illuminate\Http\Request;
use GResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\URL;

class DatasetController extends ModuleMyArticlesController
{
  public function __construct()
  {
    parent::__construct(201, '文章附件');
  }
  private function action_validate(Request $req): GResponse
  {
    // articleid
    //  $gres=$this->validate_($req);
    // keywords
    $gres = $this->validate_misc_keywords($req);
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
    $attachments = Attachment::where('articleid', $req->articleid);
    $attachments = querykeywords($attachments, ['name'], $req->keywords)
      ->orderBy('name')
      ->get([
        'id',
        'name',
      ]);
    if ($attachments->isNotEmpty()) {
      return $this->respond_success(
        200,
        '获取文章附件列表成功，且非空！',
        [
          "attachments" => $attachments->map(function (Attachment $attachment) {
            return [
              'id' => $attachment->id,
              'value' => $attachment->name,
              'url' => $attachment->renewImage5minute('small'),
            ];
          }),
        ]
      )();
    } else {
      return $this->respond_warning(201, '获取文章附件列表成功，但为空！')();
    }
  }
}
