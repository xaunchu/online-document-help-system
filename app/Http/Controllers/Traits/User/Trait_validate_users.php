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

trait Trait_validate_users
{
  use Trait_common;
  static
    $users2_default = 'users2_default',
    // 1
    $users2_IdMe_no     = 'users2_IdMe_no',       // #10
    $users2_IdMe_single = 'users2_IdMe_single',   // #11
    $users2_IdMe_any    = 'users2_IdMe_any',      // #12
    $users2_IdMe_all    = 'users2_IdMe_all',      // #14
    // 2
    $users2_UuidMe_no     = 'users2_UuidMe_no',       // #15
    $users2_UuidMe_single = 'users2_UuidMe_single',   // #16
    $users2_UuidMe_any    = 'users2_UuidMe_any',      // #17
    $users2_UuidMe_all    = 'users2_UuidMe_all',      // #19
    // 3
    $users2_Tagid_single = 'users2_Tagid_single',   // #31
    $users2_Tagid_all    = 'users2_Tagid_all';      // #34
  protected function validate_users(Collection $users, Collection $keys): ?GResponse
  {
    $vid = 2;
    $taggedtable = User::table . $vid;
    // 1
    if (!validtable($keys, $taggedtable)) {
      return null;
    }

    // 2
    // 2.1 IdMe 10-14
    // 10
    $gres = valid_key(10, self::$users2_IdMe_no, User::fulltableid(), $users, $keys, $vid, function (Collection $users) {
      return $users->doesntContain(function (User $user) {
        return $user->id == Auth::id();
      });
    }, '身份为我的用户不存在！', '身份为我的用户并非不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11
    $gres = valid_key(11, self::$users2_IdMe_single, User::fulltableid(), $users, $keys, $vid, function (Collection $users) {
      return $users->sum(function (User $user) {
        return $user->id == Auth::id() ? 1 : 0;
      }) == 1;
    }, '身份为我的用户有1个！', '身份为我的用户并非有1个！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 12
    $gres = valid_key(12, self::$users2_IdMe_any, User::fulltableid(), $users, $keys, $vid, function (Collection $users) {
      return $users->contains(function (User $user) {
        return $user->id == Auth::id();
      });
    }, '身份为我的用户存在！', '身份为我的用户并不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 14
    $gres = valid_key(14, self::$users2_IdMe_all, User::fulltableid(), $users, $keys, $vid, function (Collection $users) {
      return $users->every(function (User $user) {
        return $user->id == Auth::id();
      });
    }, '所有的用户的身份都是我！', '并非所有的用户的身份都是我！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 2.2 UuidMe 15-19
    // 15
    $gres = valid_key(15, self::$users2_UuidMe_no, User::fulltableid(), $users, $keys, $vid, function (Collection $users) {
      return $users->doesntContain(function (User $user) {
        return $user->uuid == Auth::user()->uuid;
      });
    }, '自然人为我的用户不存在！', '自然人为我的用户并非不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 16
    $gres = valid_key(16, self::$users2_UuidMe_single, User::fulltableid(), $users, $keys, $vid, function (Collection $users) {
      return $users->sum(function (User $user) {
        return $user->uuid == Auth::user()->uuid ? 1 : 0;
      }) == 1;
    }, '自然人为我的用户有1个！', '自然人为我的用户并非有1个！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 17
    $gres = valid_key(17, self::$users2_UuidMe_any, User::fulltableid(), $users, $keys, $vid, function (Collection $users) {
      return $users->contains(function (User $user) {
        return $user->uuid == Auth::user()->uuid;
      });
    }, '自然人为我的用户存在！', '自然人为我的用户并不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 19
    $gres = valid_key(19, self::$users2_UuidMe_all, User::fulltableid(), $users, $keys, $vid, function (Collection $users) {
      return $users->every(function (User $user) {
        return $user->uuid == Auth::user()->uuid;
      });
    }, '所有的用户的自然人都是我！', '并非所有的用户的自然人都是我！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.3 Tagid 31-34
    // 31:single
    $gres = valid_key(31, self::$users2_Tagid_single, User::fulltableid(), $users, $keys, $vid, function (Collection $users) {
      return $users->pluck('tagid')->unique()->count() == 1;
    }, '所有用户隶属同一单位！', '所有用户并非隶属同一单位！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    $TagidSingle = $keys->contains(self::$users2_Tagid_single) && $gres->issuccess();
    // 34:all
    $gres = valid_key(34, self::$users2_Tagid_all, User::fulltableid(), $users, $keys, $vid, function (Collection $users) {
      return $users->pluck('tagid')->unique()->count() == $users->count();
    }, '所有用户隶属于不同单位！', '所有用户并非隶属于不同单位！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${$taggedtable . '_default'});
    if (validtable($keys, $taggedtable)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4
    // 4.1 tagById
    if ($TagidSingle) {
      $gres_tagById = $this->validate_tagById($users->first()->tagid, $keys);
      if ($gres_tagById && !$gres_tagById->issuccess()) {
        return $gres_tagById;
      }
    }

    // 5
    return $this->respond_success(0, '用户验证成功！');
  }
}
