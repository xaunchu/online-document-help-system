<?php

namespace App\Http\Controllers\Traits\Orgclientsystem;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Orgclientsystem;
use GResponse;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Auth;

trait Trait_validate_orgclientsystems
{
  use Trait_common;
  abstract protected function validate_organizationById(int $orgid, Collection $keys): ?GResponse;
  abstract protected function validate_clientsystemById(int $clientsystemid, Collection $keys): ?GResponse;
  static
    $orgclientsystems2_default = 'orgclientsystems2_default',
    // 1
    $orgclientsystems2_AdminuidMe_no     = 'orgclientsystems2_AdminuidMe_no',       // # 10
    $orgclientsystems2_AdminuidMe_single = 'orgclientsystems2_AdminuidMe_single',   // # 11
    $orgclientsystems2_AdminuidMe_any    = 'orgclientsystems2_AdminuidMe_any',      // # 12
    $orgclientsystems2_AdminuidMe_all    = 'orgclientsystems2_AdminuidMe_all',      // # 14
    // 2
    $orgclientsystems2_IsenableY_no     = 'orgclientsystems2_IsenableY_no',       // # 20
    $orgclientsystems2_IsenableY_single = 'orgclientsystems2_IsenableY_single',   // # 21
    $orgclientsystems2_IsenableY_any    = 'orgclientsystems2_IsenableY_any',      // # 22
    $orgclientsystems2_IsenableY_all    = 'orgclientsystems2_IsenableY_all',      // # 24
    $orgclientsystems2_IsenableN_no     = 'orgclientsystems2_IsenableN_no',       // # 25
    $orgclientsystems2_IsenableN_single = 'orgclientsystems2_IsenableN_single',   // # 26
    $orgclientsystems2_IsenableN_any    = 'orgclientsystems2_IsenableN_any',      // # 27
    $orgclientsystems2_IsenableN_all    = 'orgclientsystems2_IsenableN_all',      // # 29
    // 3
    $orgclientsystems2_Orgid_single = 'orgclientsystems2_Orgid_single',   // # 31
    $orgclientsystems2_Orgid_all    = 'orgclientsystems2_Orgid_all',      // # 34
    // 4
    $orgclientsystems2_Clientsystemid_single = 'orgclientsystems2_Clientsystemid_single',   // # 41
    $orgclientsystems2_Clientsystemid_all    = 'orgclientsystems2_Clientsystemid_all';      // # 44
  protected function validate_orgclientsystems(Collection $orgclientsystems, Collection $keys): ?GResponse
  {
    $vid = 2;
    $taggedtable = Orgclientsystem::table . $vid;
    // 1
    if (!validtable($keys, $taggedtable)) {
      return null;
    }
    valid_keys(['Org'], $keys, [
      self::$orgclientsystems2_IsenableY_no,
      self::$orgclientsystems2_IsenableY_single,
      self::$orgclientsystems2_IsenableY_any,
      self::$orgclientsystems2_IsenableY_all,
      self::$orgclientsystems2_IsenableN_no,
      self::$orgclientsystems2_IsenableN_single,
      self::$orgclientsystems2_IsenableN_any,
      self::$orgclientsystems2_IsenableN_all,
      self::$orgclientsystems2_Clientsystemid_single,
      self::$orgclientsystems2_Clientsystemid_all,
    ], __FILE__, __LINE__);

    // 2
    // 2:1 AdminuidMe
    // 10.no
    $gres = valid_key(10, self::$orgclientsystems2_AdminuidMe_no, Orgclientsystem::fulltableid(), $orgclientsystems, $keys, $vid, function (Collection $orgclientsystems) {
      return $orgclientsystems->every(function (Orgclientsystem $orgclientsystem) {
        return $orgclientsystem->adminuid != Auth::id();
      });
    }, '部门应用系统管理员都不是我！', '部门应用系统管理员并非都不是我！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11.single
    $gres = valid_key(11, self::$orgclientsystems2_AdminuidMe_single, Orgclientsystem::fulltableid(), $orgclientsystems, $keys, $vid, function (Collection $orgclientsystems) {
      return $orgclientsystems->sum(function (Orgclientsystem $orgclientsystem) {
        return $orgclientsystem->adminuid == Auth::id() ? 1 : 0;
      }) == 1;
    }, '部门应用系统管理员有1个是我！', '部门应用系统管理员并非有1个是我！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 12.any
    $gres = valid_key(12, self::$orgclientsystems2_AdminuidMe_any, Orgclientsystem::fulltableid(), $orgclientsystems, $keys, $vid, function (Collection $orgclientsystems) {
      return $orgclientsystems->contains(function (Orgclientsystem $orgclientsystem) {
        return $orgclientsystem->adminuid == Auth::id();
      });
    }, '部门应用系统管理员中有我！', '部门应用系统管理员中并没有我！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 14.all
    $gres = valid_key(14, self::$orgclientsystems2_AdminuidMe_all, Orgclientsystem::fulltableid(), $orgclientsystems, $keys, $vid, function (Collection $orgclientsystems) {
      return $orgclientsystems->every(function (Orgclientsystem $orgclientsystem) {
        return $orgclientsystem->adminuid == Auth::id();
      });
    }, '所有部门应用系统的管理员都是我！', '所有部门应用系统的管理员并非都是我！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2:2 Isenable
    // 2:2.1 IsenableY 20-24
    // 20
    $gres = valid_key(20, self::$orgclientsystems2_IsenableY_no, Orgclientsystem::fulltableid(), $orgclientsystems, $keys, $vid, function (Collection $orgclientsystems) {
      return $orgclientsystems->doesntContain(function (Orgclientsystem $orgclientsystem) {
        return $orgclientsystem->isenable == 'y';
      });
    }, '启禁用为启用的的部门应用系统不存在！', '启禁用为启用的的部门应用系统并非不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 21
    $gres = valid_key(21, self::$orgclientsystems2_IsenableY_single, Orgclientsystem::fulltableid(), $orgclientsystems, $keys, $vid, function (Collection $orgclientsystems) {
      return $orgclientsystems->sum(function (Orgclientsystem $orgclientsystem) {
        return $orgclientsystem->isenable == 'y' ? 1 : 0;
      }) == 1;
    }, '启禁用为启用的的部门应用系统有1个！', '启禁用为启用的的部门应用系统并非有1个！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 22
    $gres = valid_key(22, self::$orgclientsystems2_IsenableY_any, Orgclientsystem::fulltableid(), $orgclientsystems, $keys, $vid, function (Collection $orgclientsystems) {
      return $orgclientsystems->contains(function (Orgclientsystem $orgclientsystem) {
        return $orgclientsystem->isenable == 'y';
      });
    }, '启禁用为启用的的部门应用系统存在！', '启禁用为启用的的部门应用系统并不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 24
    $gres = valid_key(24, self::$orgclientsystems2_IsenableY_all, Orgclientsystem::fulltableid(), $orgclientsystems, $keys, $vid, function (Collection $orgclientsystems) {
      return $orgclientsystems->every(function (Orgclientsystem $orgclientsystem) {
        return $orgclientsystem->isenable == 'y';
      });
    }, '所有的部门应用系统的启禁用都是启用的！', '并非所有的部门应用系统的启禁用都是启用的！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 2:2.2 IsenableN 25-29
    // 25
    $gres = valid_key(25, self::$orgclientsystems2_IsenableN_no, Orgclientsystem::fulltableid(), $orgclientsystems, $keys, $vid, function (Collection $orgclientsystems) {
      return $orgclientsystems->doesntContain(function (Orgclientsystem $orgclientsystem) {
        return $orgclientsystem->isenable == 'n';
      });
    }, '启禁用为禁用的部门应用系统不存在！', '启禁用为禁用的部门应用系统并非不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 26
    $gres = valid_key(26, self::$orgclientsystems2_IsenableN_single, Orgclientsystem::fulltableid(), $orgclientsystems, $keys, $vid, function (Collection $orgclientsystems) {
      return $orgclientsystems->sum(function (Orgclientsystem $orgclientsystem) {
        return $orgclientsystem->isenable == 'n' ? 1 : 0;
      }) == 1;
    }, '启禁用为禁用的部门应用系统有1个！', '启禁用为禁用的部门应用系统并非有1个！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 27
    $gres = valid_key(27, self::$orgclientsystems2_IsenableN_any, Orgclientsystem::fulltableid(), $orgclientsystems, $keys, $vid, function (Collection $orgclientsystems) {
      return $orgclientsystems->contains(function (Orgclientsystem $orgclientsystem) {
        return $orgclientsystem->isenable == 'n';
      });
    }, '启禁用为禁用的部门应用系统存在！', '启禁用为禁用的部门应用系统并不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 29
    $gres = valid_key(29, self::$orgclientsystems2_IsenableN_all, Orgclientsystem::fulltableid(), $orgclientsystems, $keys, $vid, function (Collection $orgclientsystems) {
      return $orgclientsystems->every(function (Orgclientsystem $orgclientsystem) {
        return $orgclientsystem->isenable == 'n';
      });
    }, '所有的部门应用系统的启禁用都是禁用！', '并非所有的部门应用系统的启禁用都是禁用！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2:3 Orgid 31-34
    // 31.single
    $gres = valid_key(31, self::$orgclientsystems2_Orgid_single, Orgclientsystem::fulltableid(), $orgclientsystems, $keys, $vid, function (Collection $orgclientsystems) {
      return $orgclientsystems->pluck('orgid')->unique()->count() == 1;
    }, '所有部门应用系统隶属同一部门！', '所有部门应用系统并非隶属同一部门！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    $Orgid_single = $keys->contains(self::$orgclientsystems2_Orgid_single) && $gres->issuccess();
    // 34.all
    $gres = valid_key(34, self::$orgclientsystems2_Orgid_all, Orgclientsystem::fulltableid(), $orgclientsystems, $keys, $vid, function (Collection $orgclientsystems) {
      return $orgclientsystems->pluck('orgid')->unique()->count() == $orgclientsystems->count();
    }, '所有部门应用系统隶属于不同部门！', '所有部门应用系统并非隶属于不同部门！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2:4 Clientsystemid 41-44
    // 41.single
    $gres = valid_key(41, self::$orgclientsystems2_Clientsystemid_single, Orgclientsystem::fulltableid(), $orgclientsystems, $keys, $vid, function (Collection $orgclientsystems) {
      return $orgclientsystems->pluck('clientsystemid')->unique()->count() == 1;
    }, '所有部门应用系统隶属同一应用系统！', '所有部门应用系统并非隶属同一应用系统！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    $Clientsystemid_single = $keys->contains(self::$orgclientsystems2_Clientsystemid_single) && $gres->issuccess();
    // 44.all
    $gres = valid_key(44, self::$orgclientsystems2_Clientsystemid_all, Orgclientsystem::fulltableid(), $orgclientsystems, $keys, $vid, function (Collection $orgclientsystems) {
      return $orgclientsystems->pluck('clientsystemid')->unique()->count() == $orgclientsystems->count();
    }, '所有部门应用系统隶属于不同应用系统！', '所有部门应用系统并非隶属于不同应用系统！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${$taggedtable . '_default'});
    if (validtable($keys, $taggedtable)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4
    // 4.1
    if ($Orgid_single) {
      $gres_organizationById = $this->validate_organizationById($orgclientsystems->first()->orgid, $keys);
      if ($gres_organizationById && !$gres_organizationById->issuccess()) {
        return $gres_organizationById;
      }
    }
    // 4.2
    if ($Clientsystemid_single) {
      $gres_clientsystemById = $this->validate_clientsystemById($orgclientsystems->first()->clientsystemid, $keys);
      if ($gres_clientsystemById && !$gres_clientsystemById->issuccess()) {
        return $gres_clientsystemById;
      }
    }

    // 5
    return $this->respond_success(0, '部门子系统验证成功！');
  }
}
