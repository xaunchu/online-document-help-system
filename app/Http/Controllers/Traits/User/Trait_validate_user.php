<?php

/**
 * 该文件由Xauth项目维护
 *
 * @version 20240827
 * @version 20231219
 * @version 20231213
 */

namespace App\Http\Controllers\Traits\User;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\User;
use GResponse;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Auth;

trait Trait_validate_user
{
  use Trait_common;
  abstract protected function validate_rawuserById(int $uuid, Collection $keys): ?GResponse;
  static
    $users1_default = 'users1_default',
    // 1
    $users1_IdMe_isnt = 'users1_IdMe_isnt',   // 10
    $users1_IdMe_is   = 'users1_IdMe_is',     // 11
    // 2
    $users1_UuidMe_isnt = 'users1_UuidMe_isnt',   // 15
    $users1_UuidMe_is   = 'users1_UuidMe_is';     // 16
  protected function validate_user(User $user, Collection $keys): ?GResponse
  {
    $vid = 1;
    $taggedtable = User::table . $vid;
    // 1
    if (!validtable($keys, $taggedtable)) {
      return null;
    }
    // 2
    // 2.1
    // 10
    $gres = valid_key(10, self::$users1_IdMe_isnt, User::fulltableid(), $user, $keys, $vid, function (User $user) {
      return $user->id != Auth::id();
    }, '用户不是我！', '用户并非不是我！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11
    $gres = valid_key(11, self::$users1_IdMe_is, User::fulltableid(), $user, $keys, $vid, function (User $user) {
      return $user->id != Auth::id();
    }, '用户是我！', '用户并非是我！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 2.2 UuidMe 15-16
    // 15:isnt
    $gres = valid_key(15, self::$users1_UuidMe_isnt, User::fulltableid(), $user, $keys, $vid, function (User $user) {
      return $user->uuid != Auth::user()->uuid;
    }, '自然人不是您！', '自然人并非不是您！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 16:is
    $gres = valid_key(16, self::$users1_UuidMe_is, User::fulltableid(), $user, $keys, $vid, function (User $user) {
      return $user->uuid == Auth::user()->uuid;
    }, '自然人是您！', '自然人并非是您！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${$taggedtable . '_default'});
    if (validtable($keys, $taggedtable)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4
    if (in_array(env('APP_NAME'), ['Xauth'])) {
      // 101.11.rawuserById
      $gres_rawuserById = $this->validate_rawuserById($user->uuid, $keys);
      if ($gres_rawuserById && !$gres_rawuserById->issuccess()) {
        return $gres_rawuserById;
      }
    }

    // 5
    return $this->respond_success(0, '单个用户验证成功！');
  }
}
