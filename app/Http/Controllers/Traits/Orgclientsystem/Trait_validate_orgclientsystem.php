<?php

namespace App\Http\Controllers\Traits\Orgclientsystem;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Orgclientsystem;
use GResponse;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Auth;

trait Trait_validate_orgclientsystem
{
  use Trait_common;
  abstract protected function validate_clientsystemById(int $orgid, Collection $keys): ?GResponse;
  abstract protected function validate_organizationById(int $orgid, Collection $keys): ?GResponse;
  static
    $orgclientsystems1_default = 'orgclientsystems1_default',
    $orgclientsystems1_AdminuidMe_isnt = 'orgclientsystems1_AdminuidMe_isnt', // #010
    $orgclientsystems1_AdminuidMe_is   = 'orgclientsystems1_AdminuidMe_is',   // #011
    $orgclientsystems1_IsenableY_isnt  = 'orgclientsystems1_IsenableY_isnt',  // #20
    $orgclientsystems1_IsenableY_is    = 'orgclientsystems1_IsenableY_is',    // #21
    $orgclientsystems1_IsenableN_isnt  = 'orgclientsystems1_IsenableN_isnt',  // #25
    $orgclientsystems1_IsenableN_is    = 'orgclientsystems1_IsenableN_is';    // #26

  protected function validate_orgclientsystem(Orgclientsystem $orgclientsystem, Collection $keys): ?GResponse
  {
    $vid = 1;
    $taggedtable = Orgclientsystem::table . $vid;
    // 1
    if (!validtable($keys, $taggedtable)) {
      return null;
    }
    // 2
    // 2.1 AdminuidMe
    // 10.AdminuidMe_isnt
    $gres = valid_key(10, self::$orgclientsystems1_AdminuidMe_isnt, Orgclientsystem::fulltableid(), $orgclientsystem, $keys, $vid, function (Orgclientsystem $orgclientsystem) {
      return $orgclientsystem->adminuid != Auth::id();
    }, '我不是单位管理员！', '我并非不是单位管理员！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11.AdminuidMe_is
    $gres = valid_key(11, self::$orgclientsystems1_AdminuidMe_is, Orgclientsystem::fulltableid(), $orgclientsystem, $keys, $vid, function (Orgclientsystem $orgclientsystem) {
      return $orgclientsystem->adminuid == Auth::id();
    }, '我是单位管理员！', '我并不是单位管理员！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.2 Isenable
    // 2.2.1 IsenableY
    // 20.IsenableY_isnt
    $gres = valid_key(20, self::$orgclientsystems1_IsenableY_isnt, Orgclientsystem::fulltableid(), $orgclientsystem, $keys, $vid, function (Orgclientsystem $orgclientsystem) {
      return $orgclientsystem->isenable != 'y';
    }, '部门应用系统没有启用！', '部门应用系统并非没有启用！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 21.IsenableY_is
    $gres = valid_key(21, self::$orgclientsystems1_IsenableY_is, Orgclientsystem::fulltableid(), $orgclientsystem, $keys, $vid, function (Orgclientsystem $orgclientsystem) {
      return $orgclientsystem->isenable == 'y';
    }, '部门应用系统启用！', '部门应用系统并未启用！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.2.2 IsenableN
    // 25.IsenableN_isnt
    $gres = valid_key(25, self::$orgclientsystems1_IsenableN_isnt, Orgclientsystem::fulltableid(), $orgclientsystem, $keys, $vid, function (Orgclientsystem $orgclientsystem) {
      return $orgclientsystem->isenable != 'n';
    }, '部门应用系统没有禁用！', '部门应用系统并非没有禁用！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 26.IsenableN_is
    $gres = valid_key(26, self::$orgclientsystems1_IsenableN_is, Orgclientsystem::fulltableid(), $orgclientsystem, $keys, $vid, function (Orgclientsystem $orgclientsystem) {
      return $orgclientsystem->isenable == 'n';
    }, '部门应用系统禁用！', '部门应用系统并未禁用！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${$taggedtable . '_default'});
    if (validtable($keys, $taggedtable)) {
      klog(__FILE__, __LINE__,  '存在未完成的验证！');
    }

    // 4
    // 4.1: 104.11.validate_clientsystemById
    $gres_clientsystemById = $this->validate_clientsystemById($orgclientsystem->clientsystemid, $keys);
    if ($gres_clientsystemById && !$gres_clientsystemById->issuccess()) {
      return $gres_clientsystemById;
    }

    // 4.2: 201.11.validate_organizationById
    $gres_organizationById = $this->validate_organizationById($orgclientsystem->orgid, $keys);
    if ($gres_organizationById && !$gres_organizationById->issuccess()) {
      return $gres_organizationById;
    }

    // 5
    return $this->respond_success(0, '单个部门子系统验证成功！');
  }
}
