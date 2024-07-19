<?php

/**
 * 本文件由 Xauth项目维护
 * 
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
    $slogouturl = env('MIX_SERVER_URL') . 'slogout';
    $homeurl = route('check');
    return view('LocalAuth.logout')
      ->with('slogouturl', $slogouturl)
      ->with('homeurl', $homeurl);
  }
}
