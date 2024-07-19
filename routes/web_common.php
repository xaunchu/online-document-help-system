<?php

/**
 * 各应用系统的公用路由信息
 * 本文件由 Xauth项目维护
 * 
 * 以下路径和路由名，须确保其他路由中无重复
 * 路由名     路径              备注
 *  welcome  /                访客路由，供未登录用户访问。不经过AuthCheck中间件
 *  home     /home            家路由，供已登录用户访问。需要AuthCheck中间件
 *  check    /check           判断路由，根据当前是否登录，转到访客路由，或家路由
 *  无       /profile/action  获取登录用户个人信息
 *  无       /users/getinfo   获取个人信息(deprecated)
 * 
 * @version 20240620
 * 从web.php路由文件中分离出来
 */

use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;

use App\Http\Controllers\Profile\ProfileController;

Route::get('/', function () {
  return view('welcome');
})->name('welcome');
// 
Route::get('/home', function () {
  return view('home');
})->name('home')->middleware('authcheck');
// 
Route::get('/check', function () {
  return redirect()->route(Auth::check() ? 'home' : 'welcome');
})->name('check');
Route::get('/users/getinfo', function () {
  return response([
    'msgid' => Auth::check() ? 200 : 201,
    'type' => Auth::check() ? 'success' : 'error',
    'msg' => Auth::check() ? '获取用户信息成功！' : '获取用户信息失败！',
    'errs' => [],
    'data' => [
      'realname' => Auth::check() ? Auth::user()->realname : '未登录',
      'name' => Auth::check() ? Auth::user()->name : '',
      'tagzhname' => Auth::check() ? Auth::user()->tagzhname : '',
      'url' => env('APP_DEBUG') ? '' : env('MIX_SERVER_URL'),
    ],
  ]);
});

// Profile
Route::prefix('profile')->group(function () {
  Route::get('action', [ProfileController::class, 'action']);
});
