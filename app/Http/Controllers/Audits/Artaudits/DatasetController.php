<?php

namespace App\Http\Controllers\Audits\Artaudits;

use App\Http\Controllers\Audits\ModuleAuditsController;
use App\Models\Artaudit;
use App\Models\User;
use GResponse;
use Illuminate\Http\Request;

class DatasetController extends ModuleAuditsController
{
  public function __construct()
  {
    parent::__construct(102, "获取历史反馈");
  }

  private function action_validate(Request $req): GResponse
  {
    // 通过验证
    return $this->respond_success(0, '通过验证！');
  }
  public function action(Request $req)
  {
    $gres = $this->action_validate($req);
    if (!$gres->issuccess()) return $gres();

    $artaudits = Artaudit::where('articleid', $req->articleid)
      ->orderByDesc("createtime")
      ->get()
      ->each(function ($artaudit) {
        $artaudit->content = nl2br($artaudit->content);
        $artaudit->statusname = Artaudit::statuses[$artaudit->status];
        $artaudit->creatorrealname = User::where('uuid', $artaudit->creatoruuid)->first()->realname;
      });

    return $this->respond_success(
      200,
      '获取历史反馈成功！',
      [
        'artaudits' => $artaudits,
      ]
    )();
  }
}
