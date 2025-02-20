<?php

namespace App\Http\Controllers\My\Articles;

use App\Http\Controllers\My\ModuleMyController;
use App\Models\Article;
use Illuminate\Http\Request;
use App\Models\Attachment;
use Exception;
use GResponse;
use Illuminate\Http\Response;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Auth;

class UploadsController extends ModuleMyController
{
  public function __construct()
  {
    parent::__construct(201, '上传文件');
  }
  private function action_validate(Request $req): GResponse
  {
    // articleid

    // file.available

    // 通过验证
    return $this->respond_success(0, '通过验证！');
  }
  public function action(Request $req): Response|array
  {
    // <200
    $gres = $this->action_validate($req);
    if (!$gres->issuccess()) return $gres();

    // >=200
    $attachments = collect();
    try {
      $article = Article::find($req->articleid);
      $files = $req->file('file');
      if (!is_array($files)) $files = [$files];
      $files = collect($files);
      $attachments = $files->map(function (UploadedFile $file) use ($article) {
        $attachment = new Attachment();
        $attachment->articleid = $article->id;
        $attachment->name = $file->getClientOriginalName();
        $attachment->ext = $file->extension();
        $attachment->salt = rand();
        $attachment->creatoruuid = Auth::user()->uuid;
        $attachment->createtime = time();
        $attachment->modifieruuid = Auth::user()->uuid;
        $attachment->modifytime = time();
        $attachment->save();
        // 注意，storeAs中的路径，是相对于storage_path('app')的
        $file->storeAs($article->mediapath(), $attachment->filename());
        return [
          'id' => $attachment->id,
          'value' => $attachment->name, // 标题
          'filename' => $attachment->filename(),
          'ext' => $attachment->ext,
          'createtime' => $attachment->createtime,
          'modifytime' => $attachment->modifytime,
        ];
      });
      $success = true;
    } catch (Exception $e) {
      $success = false;
    }
    $x = collect();
    $attachments->map(function ($attachment, $idx) use (&$x) {
      // 此处 'file'字符串只能使用word，设置成中文后出错
      $x->put(sprintf('file%d.%s', $idx, $attachment['ext']), sprintf('{{IMAGE#%d}}', $attachment['id']));
    });
    return [
      "msg" => "",
      "code" => 0,
      "data" => [
        // "errFiles" => ['filename', 'filename2'],
        "succMap" => $x,
      ]
    ];

    if ($success) {
      return $this->respond_success(200, '文件上传成功！', [
        'attachments' => $attachments,
      ])();
    } else {
      return $this->respond_error(201, '文件上传失败、文章提交失败！')();
    }
  }
}
