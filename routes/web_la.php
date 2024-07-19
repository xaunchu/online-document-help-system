<?php

/**
 * 各应用系统的本地认证的路由信息
 * 本文件由 Xauth项目维护
 * 
 * 请在web.php路由文件中，包含此文件。
 * 以下路径和路由名，须确保其他路由中无重复：
 * 路由名            路径              备注
 *  logout          /logout          注销本地已登录用户信息，使登出本地应用系统
 *  getaccess       /la/getaccess    获取本地访问令牌
 *  storeaccess     /la/storeaccess  存储本地访问令牌
 *  localauth       /la/lauth        本地认证检查      
 * 
 * @version 20240620
 * 初始化
 */

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\LocalAuth\LocalAuthController;
use App\Http\Controllers\LocalAuth\LogoutController as LocalAuthLogoutController;

// 客户端登录
Route::get('logout', [LocalAuthLogoutController::class, 'front'])->name('logout');

Route::prefix('la')->group(function () {
  Route::get('getaccess', [LocalAuthController::class, 'getAccess'])->name('getaccess');
  Route::get('storeaccess', [LocalAuthController::class, 'storeAccess'])->name('storeaccess');
  Route::get('lauth', [LocalAuthController::class, 'lauth'])->name('localauth');
});
