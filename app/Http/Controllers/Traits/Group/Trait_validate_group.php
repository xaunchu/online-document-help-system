<?php

/**
 * 该文件由Org项目维护
 *
 * @version 20241218
 * 增加了grouproleById
 * @version 20240719
 * 删除category
 * @version 20230217
 * 增加了Inspec的角色
 * @version 20231216
 */

namespace App\Http\Controllers\Traits\Group;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Group;
use GResponse;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Auth;

trait Trait_validate_group
{
  use Trait_common;
  abstract protected function validate_groupusersByGroupid(int $groupid, Collection $keys): ?GResponse;
  abstract protected function validate_orgclientsystemById(int $orgclientsystemid, Collection $keys): ?GResponse;
  abstract protected function validate_grouproleById(int $roleid, Collection $keys): ?GResponse;
  static
    $groups1_default = 'groups1_default',
    $groups1_AdminuidMe_isnt = 'groups1_AdminuidMe_isnt', // 10
    $groups1_AdminuidMe_is   = 'groups1_AdminuidMe_is',   // 11
    $groups1_IsenableY_isnt = 'groups1_IsenableY_isnt', // 20  **
    $groups1_IsenableY_is   = 'groups1_IsenableY_is',   // 21  **
    $groups1_IsenableN_isnt = 'groups1_IsenableN_isnt', // 25  **
    $groups1_IsenableN_is   = 'groups1_IsenableN_is',   // 26  **
    $groups1_IsfreezedY_isnt = 'groups1_IsfreezedY_isnt', // 100  **
    $groups1_IsfreezedY_is   = 'groups1_IsfreezedY_is',   // 101  **
    $groups1_IsfreezedN_isnt = 'groups1_IsfreezedN_isnt', // 105  **
    $groups1_IsfreezedN_is   = 'groups1_IsfreezedN_is';   // 106  **

  protected function validate_group(Group $group, Collection $keys): ?GResponse
  {
    $vid = 1;
    $taggedtable = Group::table . $vid;
    // 1
    if (!validtable($keys, $taggedtable)) {
      return null;
    }

    // 2
    // 2.1 AdminuidMe 10-14
    // 10:isnt
    $gres = valid_key(10, self::$groups1_AdminuidMe_isnt, Group::fulltableid(), $group, $keys, $vid, function (Group $group) {
      return $group->adminuid != Auth::id();
    }, '群体管理员不是您！', '群体管理员并非不是您！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11:is
    $gres = valid_key(11, self::$groups1_AdminuidMe_is, Group::fulltableid(), $group, $keys, $vid, function (Group $group) {
      return $group->adminuid == Auth::id();
    }, '群体管理员是您！', '群体管理员并不是您！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.2 Isenable 20-29
    if (env('APP_NAME') == 'Org') {
      // 2.2.1 IsenableY 20-24
      // 20:isnt
      $gres = valid_key(20, self::$groups1_IsenableY_isnt, Group::fulltableid(), $group, $keys, $vid, function (Group $group) {
        return $group->isenable != 'y';
      }, '群体未启用！', '群体并非未启用！');
      if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
      // 21:is
      $gres = valid_key(21, self::$groups1_IsenableY_is, Group::fulltableid(), $group, $keys, $vid, function (Group $group) {
        return $group->isenable == 'y';
      }, '群体启用！', '群体并未启用！');
      if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

      // 2.2.2 IsenableN 25-29
      // 25:isnt
      $gres = valid_key(25, self::$groups1_IsenableN_isnt, Group::fulltableid(), $group, $keys, $vid, function (Group $group) {
        return $group->isenable != 'n';
      }, '群体未禁用！', '群体并非未禁用！');
      if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
      // 26:is
      $gres = valid_key(26, self::$groups1_IsenableN_is, Group::fulltableid(), $group, $keys, $vid, function (Group $group) {
        return $group->isenable == 'n';
      }, '群体禁用！', '群体并未禁用！');
      if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    }

    // 2.3 Isfreezed 100-109
    if (env('APP_NAME') == 'Org') {
      // 2.3.1 IsfreezedY 100-104
      // 100:isnt
      $gres = valid_key(100, self::$groups1_IsfreezedY_isnt, Group::fulltableid(), $group, $keys, $vid, function (Group $group) {
        return $group->isfreezed != 'y';
      }, '群体未冻结！', '群体并非未冻结！');
      if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
      // 26:is
      $gres = valid_key(26, self::$groups1_IsfreezedY_is, Group::fulltableid(), $group, $keys, $vid, function (Group $group) {
        return $group->isfreezed == 'y';
      }, '群体冻结！', '群体并未冻结！');
      if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

      // 2.3.2 IsfreezedN 105-109
      // 105:isnt
      $gres = valid_key(105, self::$groups1_IsfreezedN_isnt, Group::fulltableid(), $group, $keys, $vid, function (Group $group) {
        return $group->isfreezed != 'n';
      }, '群体未解冻！', '群体并非未解冻！');
      if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
      // 106:is
      $gres = valid_key(106, self::$groups1_IsfreezedN_is, Group::fulltableid(), $group, $keys, $vid, function (Group $group) {
        return $group->isfreezed == 'n';
      }, '群体解冻！', '群体并未解冻！');
      if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    }

    // 3
    rmcolval($keys, self::${$taggedtable . '_default'});
    if (validtable($keys, $taggedtable)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4
    // 203.11.orgclientsystemById
    $gres_orgclientsystemById = $this->validate_orgclientsystemById($group->orgclientsystemid, $keys);
    if ($gres_orgclientsystemById && !$gres_orgclientsystemById->issuccess()) {
      return $gres_orgclientsystemById;
    }
    // 204.22.groupusersByGroupid
    $gres_groupusersByGroupid = $this->validate_groupusersByGroupid($group->id, $keys);
    if ($gres_groupusersByGroupid && !$gres_groupusersByGroupid->issuccess()) {
      return $gres_groupusersByGroupid;
    }
    // 112.11.grouproleById
    $gres_grouproleById = $this->validate_grouproleById($group->roleid, $keys);
    if ($gres_grouproleById && !$gres_grouproleById->issuccess()) {
      return $gres_grouproleById;
    }

    // 5
    return $this->respond_success(0, '单个群体验证成功！');
  }
}
