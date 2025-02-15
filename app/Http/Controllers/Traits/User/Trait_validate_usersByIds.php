<?php

/**
 * 该文件由Xauth项目维护
 *
 * @version 20241221
 */

namespace App\Http\Controllers\Traits\User;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\User;
use GResponse;
use Illuminate\Support\Collection;

trait Trait_validate_usersByIds
{
  use Trait_common;
  abstract protected function validate_users(Collection $users, Collection $keys): ?GResponse;
  static
    $users21_default = 'users21_default',
    $users21_no     = 'users21_no',     // #010
    $users21_single = 'users21_single', // #011
    $users21_any    = 'users21_any',    // #012
    $users21_all    = 'users21_all';    // #014
  protected function validate_usersByIds(array $userids, Collection $keys): ?GResponse
  {
    $vid = 21;
    $taggedtable = User::table . $vid;
    // 1
    if (!validtable($keys, $taggedtable)) {
      return null;
    }

    // 2
    $users = User::find($userids);
    // 10:no
    $gres = valid_key(10, self::$users21_no, User::fulltableid(), $users, $keys, $vid, function (Collection $users) {
      return $users->isEmpty();
    }, '用户不存在！', '用户并非不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11:single
    $gres = valid_key(11, self::$users21_single, User::fulltableid(), $users, $keys, $vid, function (Collection $users) {
      return $users->count() == 1;
    }, '用户存在1个！', '用户并非存在1个！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 12:any
    $gres = valid_key(12, self::$users21_any, User::fulltableid(), $users, $keys, $vid, function (Collection $users) {
      return $users->isNotEmpty();
    }, '用户存在！', '用户并不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 14:all
    $gres = valid_key(14, self::$users21_all, User::fulltableid(), $users, $keys, $vid, function (Collection $users) use ($userids) {
      return $users->count() == count($userids);
    }, '用户都存在！', '用户并非都存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${$taggedtable . '_default'});
    if (validtable($keys, $taggedtable)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4
    if ($users->isNotEmpty()) {
      $gres_users = $this->validate_users($users, $keys);
      if ($gres_users && !$gres_users->issuccess()) {
        return $gres_users;
      }
    }

    // 5
    return $this->respond_success(0, '根据多个用户编号验证多个用户成功！');
  }
}
