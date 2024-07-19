<?php

/**
 * 本文件由 Xauth项目维护
 * 
 * @version 20240620
 * 初始化
 */

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Session;

class AuthCheck
{
  /**
   * Handle an incoming request.
   *
   * @param  \Illuminate\Http\Request  $request
   * @param  \Closure  $next
   * @return mixed
   */
  public function handle(Request $request, Closure $next)
  {
    // 1.调试模式下，自动登录MIX_UID对应的用户
    if (env('APP_DEBUG')) {
      if (!Auth::check() || env('MIX_UID') != Auth::id()) {
        Auth::loginUsingId(env('MIX_UID'));
      }
      return $next($request);
    }

    // 2.已登录且未过期：通过验证
    if (Auth::check() && Session::has('accesstimeout') && time() < Session::get('accesstimeout')) {
      return $next($request);
    }

    // 3.正常前端路由页面：跳转验证页面
    if ($request->ajax()) {
      return response([
        'type' => 'error',
        'msgid' => 250,
        'msg' => '未登录或已超时！',
      ]);
    } else {
      $queries = $request->query();
      $queries['backurl'] = $request->url();
      $url = route('getaccess') . '?' . http_build_query($queries);
      return redirect($url);
    }
  }
}
