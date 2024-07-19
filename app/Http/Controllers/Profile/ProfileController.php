<?php

/**
 * 本文件由 Xauth项目维护
 * 
 * @version 20240620
 * 初始化
 */

namespace App\Http\Controllers\Profile;

use GResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;

class ProfileController extends ModuleProfileController
{
  public function __construct()
  {
    parent::__construct(1, '个人信息');
  }
  private function common_validate(Request $req): GResponse
  {
    // 通过验证
    return $this->respond_success(0, '通过验证！');
  }
  private function action_validate(Request $req): GResponse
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
    if (Auth::check()) {
      return $this->respond_success(
        200,
        '获取个人信息成功！',
        [
          'name' => Auth::user()->name,
          'realname' => Auth::user()->realname,
        ]
      )();
    } else {
      return $this->respond_warning(201, '尚未登录！')();
    }
  }
}
