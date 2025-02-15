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
use Illuminate\Support\Facades\Session;

class LocalAuthController extends ModuleLocalAuthController
{
  use Trait_deAccess;
  public function __construct()
  {
    parent::__construct(1, '客户端认证');
  }
  private function direct2getrefresh($backurl)
  {
    $url = env('URL_XAUTH');
    $params = [
      'appid' => appid(),
      'backurl' => $backurl,
    ];
    $query = http_build_query($params);
    $fullUrl = $url . 'sa/getrefresh?' . $query;

    return redirect()->away($fullUrl);
  }
  /**
   *
   */
  public function lauth(Request $req)
  {
    if (!$req->has('accesstoken') || !$req->has('backurl')) {
      klog(__FILE__, __LINE__, '未传入足够参数！');
    }
    $payload = $this->deAccess($req->input('accesstoken'), env('AUTH_KEY'));
    if ($this->isvalidAccesstoken($payload)) {
      // 修复本地Session
      $this->lfix($payload->uid, $payload->exp);
      // 转backurl
      return redirect()->away($req->backurl);
    } else {
      // 转认证服务器
      return $this->direct2getrefresh($req->backurl);
    }
  }
  /**
   * 判断给出的认证令牌中的内容是否有效
   *
   * 无效的标准有：
   * 1.认证令牌无法解析，即$payload==null
   *
   * @param Object|null $payload 认证令牌的解析载荷。当无法解析时，取值为null。
   * 正常解析时，包含的属性有：
   *   1.uid
   * @return bool 是否有效
   */
  private function isvalidAccesstoken($payload): bool
  {
    // 1.
    if (empty($payload)) return false;

    return true;
  }

  public function getAccess(Request $req)
  {
    $backurl = $req->has('backurl') ? $req->input('backurl') : url()->previous();
    return view('LocalAuth.getaccess')
      ->with('backurl', $backurl);
  }
  public function storeAccess(Request $req)
  {
    $accesstoken = $req->has('accesstoken') ? $req->input('accesstoken') : '';
    $backurl = $req->has('backurl') ? $req->input('backurl') : route('home');
    return view('LocalAuth.storeaccess')
      ->with('accesstoken', $accesstoken)
      ->with('backurl', $backurl);
  }
  /**
   */
  private function lfix($uid,  $accesstimeout)
  {
    Auth::loginUsingId($uid);
    Session::put('accesstimeout', $accesstimeout);
  }
}
