<?php

namespace App\Http\Controllers\Traits\Groupuser;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Groupuser;
use GResponse;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Auth;

trait Trait_validate_groupuser
{
  use Trait_common;
  abstract protected function validate_groupusersByGroupid(int $groupid, Collection $keys): ?GResponse;
  abstract protected function validate_groupById(int $groupid, Collection $keys): ?GResponse;
  abstract protected function validate_userById(int $userid, Collection $keys): ?GResponse;
  static
    $groupusers1_default = 'groupusers1_default',
    // 1
    $groupusers1_UidMe_isnt = 'groupusers1_UidMe_isnt', // #10
    $groupusers1_UidMe_is   = 'groupusers1_UidMe_is',   // #11
    // 2
    $groupusers1_IsenableY_isnt = 'groupusers1_IsenableY_isnt', // #20
    $groupusers1_IsenableY_is   = 'groupusers1_IsenableY_is',   // #21
    $groupusers1_IsenableN_isnt = 'groupusers1_IsenableN_isnt', // #25
    $groupusers1_IsenableN_is   = 'groupusers1_IsenableN_is';   // #26
  protected function validate_groupuser(Groupuser $groupuser, Collection $keys): ?GResponse
  {
    $vid = 1;
    $taggedtable = Groupuser::table . $vid;
    // 1
    if (!validtable($keys, $taggedtable)) {
      return null;
    }
    valid_keys(['Org'], $keys, [
      self::$groupusers1_IsenableY_isnt,
      self::$groupusers1_IsenableY_is,
      self::$groupusers1_IsenableN_isnt,
      self::$groupusers1_IsenableN_is,
    ], __FILE__, __LINE__);

    // 2
    // 2:1 UidMe
    // 10.isnt
    $gres = valid_key(10, self::$groupusers1_UidMe_isnt, Groupuser::fulltableid(), $groupuser, $keys, $vid, function (Groupuser $groupuser) {
      return $groupuser->uid != Auth::id();
    }, '我不是群体成员！', '我并非不是群体成员！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11.UidMe_is
    $gres = valid_key(11, self::$groupusers1_UidMe_is, Groupuser::fulltableid(), $groupuser, $keys, $vid, function (Groupuser $groupuser) {
      return $groupuser->uid == Auth::id();
    }, '我是群体成员！', '我并非群体成员！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2:2 Isenable 20-29
    // 2:2.1 IsenableY 20-24
    // 20
    $gres = valid_key(20, self::$groupusers1_IsenableY_isnt, Groupuser::fulltableid(), $groupuser, $keys, $vid, function (Groupuser $groupuser) {
      return $groupuser->isenable != 'y';
    }, '启禁用不是启用！', '启禁用并非不是启用！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 21
    $gres = valid_key(21, self::$groupusers1_IsenableY_is, Groupuser::fulltableid(), $groupuser, $keys, $vid, function (Groupuser $groupuser) {
      return $groupuser->isenable != 'y';
    }, '启禁用不是启用！', '启禁用并非不是启用！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 2:2.2 IsenableN 25-29
    // 25
    $gres = valid_key(25, self::$groupusers1_IsenableN_isnt, Groupuser::fulltableid(), $groupuser, $keys, $vid, function (Groupuser $groupuser) {
      return $groupuser->isenable != 'n';
    }, '启禁用不是禁用！', '启禁用并非不是禁用！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 26
    $gres = valid_key(26, self::$groupusers1_IsenableN_is, Groupuser::fulltableid(), $groupuser, $keys, $vid, function (Groupuser $groupuser) {
      return $groupuser->isenable != 'n';
    }, '启禁用不是禁用！', '启禁用并非不是禁用！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${$taggedtable . '_default'});
    if (validtable($keys, $taggedtable)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4
    $gres_groupusersByGroupid = $this->validate_groupusersByGroupid($groupuser->groupid, $keys);
    if ($gres_groupusersByGroupid && !$gres_groupusersByGroupid->issuccess()) {
      return $gres_groupusersByGroupid;
    }
    $gres_groupById = $this->validate_groupById($groupuser->groupid, $keys);
    if ($gres_groupById && !$gres_groupById->issuccess()) {
      return $gres_groupById;
    }
    $gres_userById = $this->validate_userById($groupuser->uid, $keys);
    if ($gres_userById && !$gres_userById->issuccess()) {
      return $gres_userById;
    }
    // 5
    return $this->respond_success(0, '单个群体成员验证成功！');
  }
}
