<?php

namespace App\Http\Controllers\My\Articles\Attachments;

use App\Http\Controllers\My\Articles\ModuleMyArticlesController;
use App\Models\Attachment;
use Illuminate\Http\Request;
use GResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Throwable;

class DeletesController extends ModuleMyArticlesController
{
  public function __construct()
  {
    parent::__construct(292, '批量删除附件');
  }
  private function action_validate(Request $req): GResponse
  {
    // attachmentids
    $gres = $this->validate_attachments_ids($req);
    if (!$gres->issuccess()) return $gres;
    $gres = $this->validate_attachmentsByIds($req->attachmentids, collect([
      self::$attachments21_all,
      self::$attachments2_Articleid_single,
      self::$articles11_existent,
      self::$articles1_AdminuidMe_is,
      self::$articles1_IsdeletedN_is,
    ]));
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
    $attachments = Attachment::find($req->attachmentids);
    $article = $attachments->first()->article;
    DB::beginTransaction();
    try {
      $pathfiles = $attachments->map(function (Attachment $attachment) use ($article) {
        $pathfile =  $article->mediapath() . $attachment->filename();
        if (!$attachment->delete()) {
          throw new Throwable("删除附件时出错！");
        }
        return $pathfile;
      });
      $pathfiles->each(function ($pathfile) {
        if (Storage::exists($pathfile)) Storage::delete($pathfile);
      });
      DB::commit();
      return $this->respond_success(200, '附件删除成功！')();
    } catch (Throwable $e) {
      DB::rollBack();
      return $this->respond_error(201, '附件删除失败或部分失败，请刷新附件列表！')();
    }
  }
}
