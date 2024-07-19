<?php

/**
 * 该文件由Xauth项目维护
 * 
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
    $users1_UuidMe_isnt = 'users1_UuidMe_isnt',   // 10
    $users1_UuidMe_is   = 'users1_UuidMe_is';     // 11
  protected function validate_user(User $user, Collection $keys): ?GResponse
  {
    // 1
    $vid = 1;
    if (!validtable($keys, 'users' . $vid)) {
      return null;
    }
    // 2
    // 2.1 UuidMe 10-11
    // 10:isnt
    $gres = valid_key(10, self::$users1_UuidMe_isnt, User::fulltableid(), $user, $keys, $vid, function (User $user) {
      return $user->uuid != Auth::user()->uuid;
    }, '用户不是您！', '用户并非不是您！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11:is
    $gres = valid_key(11, self::$users1_UuidMe_is, User::fulltableid(), $user, $keys, $vid, function (User $user) {
      return $user->uuid == Auth::user()->uuid;
    }, '用户是您！', '用户并非是您！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${'users' . $vid . '_default'});
    if (validtable($keys, 'users' . $vid)) {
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
