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
 *  hao      /hao             跳转到导航页
 *  无       /profile/action  获取登录用户个人信息
 *
 * @version 20241204
 * 添加了/hao导航页
 * @version 20240922
 * 保证访问/welcome时，必须由/check转向过来，并处理未登录状态。即，
 * 如果直接访问welcome，将转向去/check；
 * 如果由/check检测到用户未登录，再向访问welcome，此时才显示welcome内容。
 * @version 20240730
 * 删除了原来的/users/getinfo/ 获取登录用户信息的路由。
 * @version 20240620
 * 从web.php路由文件中分离出来
 */

use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;

use App\Http\Controllers\Profile\ProfileController;
use Illuminate\Http\Request;
use App\Models\User;

Route::get('/', function (Request $req) {
    if (!$req->session()->has('checked')) {
        return redirect()->route('check');
    }
    return view('welcome');
})->name('welcome');

Route::get('/home', function () {
    return view('home');
})->name('home')->middleware('authcheck');

Route::get('/check', function (Request $req) {
    $req->session()->flash('checked', true);

    if (Auth::check()) {
        return redirect()->route('home');
    } else {
        return redirect()->route('welcome');
    }
})->name('check');

Route::get('/hao', function () {
    return redirect(env('URL_HAO'));
})->name('hao');

Route::prefix('profile')->group(function () {
    Route::get('action', [ProfileController::class, 'action']);
});
