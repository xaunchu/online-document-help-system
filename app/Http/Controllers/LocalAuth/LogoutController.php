<?php

/**
 * 本文件由 Xauth项目维护
 *
 * @version 20241204
 * 变更了认证页面网址名URL_XAUTH
 * @version 20240620
 * 初始化
 */

namespace App\Http\Controllers\LocalAuth;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class LogoutController extends ModuleLocalAuthController
{
  public function __construct()
  {
    parent::__construct(2, '客户端注销');
  }
  public function front(Request $req)
  {
    Auth::logout();
    $slogouturl = env('URL_XAUTH') . 'slogout';
    $homeurl = route('check');
    return view('LocalAuth.logout')
      ->with('slogouturl', $slogouturl)
      ->with('homeurl', $homeurl);
  }
}
