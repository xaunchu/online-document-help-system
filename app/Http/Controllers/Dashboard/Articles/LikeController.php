<?php

namespace App\Http\Controllers\Dashboard\Articles;

use App\Http\Controllers\Dashboard\ModuleDashboardController;
use App\Models\Artlike;
use GResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;

class LikeController extends ModuleDashboardController
{
  public function __construct()
  {
    parent::__construct(211, '点赞文章');
  }
  private function action_validate(Request $req): GResponse
  {
    // articleid

    // 必须是登录用户才能点赞 
    if (!Auth::check()) {
      return $this->respond_error(101, '只有登录用户才能点赞！');
    }
    // 尚未点赞
    if (Artlike::where([
      ['articleid', $req->articleid],
      ['creatoruuid', Auth::user()->uuid],
    ])->exists()) {
      return $this->respond_error(102, '您已经点赞过，无需重复点赞！');
    }
    // 通过验证
    return $this->respond_success(0, '通过验证！');
  }

  public function action(Request $req): Response
  {
    // <200
    $gres = $this->action_validate($req);
    if (!$gres->issuccess()) return $gres();

    // >=200
    $artlike = new Artlike();
    $artlike->articleid = $req->articleid;
    $artlike->creatoruuid = Auth::user()->uuid;
    $artlike->createtime = time();
    if ($artlike->save()) {
      return $this->respond_success(200, '点赞成功！')();
    } else {
      return $this->respond_error(201, '点赞失败！')();
    }
  }
}
