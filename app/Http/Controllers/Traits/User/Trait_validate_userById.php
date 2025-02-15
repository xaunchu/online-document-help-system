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

trait Trait_validate_userById
{
  use Trait_common;
  abstract protected function validate_user(User $user, Collection $keys): ?GResponse;
  static
    $users11_default = 'users11_default',
    $users11_nonexistent = 'users11_nonexistent', // #010
    $users11_existent    = 'users11_existent';    // #011
  protected function validate_userById(int $userid, Collection $keys): ?GResponse
  {
    $vid = 11;
    $taggedtable = User::table . $vid;
    // 1
    if (!validtable($keys, $taggedtable)) {
      return null;
    }

    // 2
    $user = User::find($userid);
    // 10:nonexistent
    $gres = valid_key(10, self::$users11_nonexistent, User::fulltableid(), $user, $keys, $vid, function (User $user) {
      return empty($user);
    }, '用户不存在！', '用户并非不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11:existent
    $gres = valid_key(11, self::$users11_existent, User::fulltableid(), $user, $keys, $vid, function (User $user) {
      return !empty($user);
    }, '用户存在！', '用户并不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${$taggedtable . '_default'});
    if (validtable($keys, $taggedtable)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4
    if ($user) {
      $gres_user = $this->validate_user($user, $keys);
      if ($gres_user && !$gres_user->issuccess()) {
        return $gres_user;
      }
    }

    // 5
    return $this->respond_success(0, '根据用户编号获取单个用户验证成功');
  }
}
