<?php

namespace App\Http\Controllers\Audits\Artaudits;

use App\Http\Controllers\Audits\ModuleAuditsController;
use App\Models\Artaudits;
use App\Models\Article;
use GResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;

class InsertController extends ModuleAuditsController
{
  public function __construct()
  {
    parent::__construct(102, "审核反馈");
  }

  private function action_validate(Request $req): GResponse
  {
    // 通过验证
    return $this->respond_success(0, '通过验证！');
  }
  public function action(Request $req): Response
  {
    $gres = $this->action_validate($req);
    if (!$gres->issuccess()) return $gres();

    $artaudit = new Artaudits();
    $artaudit->articleid = $req->articleid;
    $artaudit->status = $req->status;
    $artaudit->content = $req->content;
    $artaudit->createtime = time();
    $artaudit->creatoruuid = Auth::user()->uuid;

    $success = $artaudit->save();

    $article = Article::find($req->articleid);
    $article->status = $req->status;
    $article->save();

    if ($success) {
      return $this->respond_success(
        200,
        "反馈提交成功",
        [
          'artaudit' => $artaudit,
        ],
      )();
    } else {
      return $this->respond_error(201, '反馈提交失败！')();
    }
  }
}
