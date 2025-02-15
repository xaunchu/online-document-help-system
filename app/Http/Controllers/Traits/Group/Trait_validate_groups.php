<?php

/**
 * 该文件由Org项目维护
 *
 * @version 20241218
 * 增加了roleid
 * @version 20240827
 * @version 20240720
 * 删除了原有的群体类型字段category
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

trait Trait_validate_groups
{
  use Trait_common;
  abstract protected function validate_orgclientsystemById(int $orgclientsystemid, Collection $keys): ?GResponse;
  abstract protected function validate_grouproleById(int $roleid, Collection $keys): ?GResponse;
  static
    $groups2_default = 'groups2_default',
    $groups2_AdminuidMe_no      = 'groups2_AdminuidMe_no',      // 10
    $groups2_AdminuidMe_single  = 'groups2_AdminuidMe_single',  // 11
    $groups2_AdminuidMe_any     = 'groups2_AdminuidMe_any',     // 12
    $groups2_AdminuidMe_all     = 'groups2_AdminuidMe_all',     // 14
    $groups2_IsenableY_no       = 'groups2_IsenableY_no',       // 20
    $groups2_IsenableY_single   = 'groups2_IsenableY_single',   // 21
    $groups2_IsenableY_any      = 'groups2_IsenableY_any',      // 22
    $groups2_IsenableY_all      = 'groups2_IsenableY_all',      // 24
    $groups2_IsenableN_no       = 'groups2_IsenableN_no',       // 25
    $groups2_IsenableN_single   = 'groups2_IsenableN_single',   // 26
    $groups2_IsenableN_any      = 'groups2_IsenableN_any',      // 27
    $groups2_IsenableN_all      = 'groups2_IsenableN_all',      // 29
    $groups2_Orgclientsystemid_single = 'groups2_Orgclientsystemid_single',       // 31
    $groups2_Orgclientsystemid_all    = 'groups2_Orgclientsystemid_all',          // 34
    $groups2_Roleid_single = 'groups2_Roleid_single',       // 41
    $groups2_Roleid_all    = 'groups2_Roleid_all',          // 44
    $groups2_IsfreezedY_no      = 'groups2_IsfreezedY_no',      // 100
    $groups2_IsfreezedY_single  = 'groups2_IsfreezedY_single',  // 101
    $groups2_IsfreezedY_any     = 'groups2_IsfreezedY_any',     // 102
    $groups2_IsfreezedY_all     = 'groups2_IsfreezedY_all',     // 104
    $groups2_IsfreezedN_no      = 'groups2_IsfreezedN_no',      // 105
    $groups2_IsfreezedN_single  = 'groups2_IsfreezedN_single',  // 106
    $groups2_IsfreezedN_any     = 'groups2_IsfreezedN_any',     // 107
    $groups2_IsfreezedN_all     = 'groups2_IsfreezedN_all';     // 109


  protected function validate_groups(Collection $groups, Collection $keys): GResponse
  {
    $vid = 2;
    $taggedtable = Group::table . $vid;
    // 1
    if (!validtable($keys, $taggedtable)) {
      return null;
    }

    // 2
    // 2.1 AdminuidMe 10-14
    // 10:no
    $gres = valid_key(10, self::$groups2_AdminuidMe_no, Group::fulltableid(), $groups, $keys, $vid, function (Collection $groups) {
      return $groups->every(function (Group $group) {
        return $group->adminuid != Auth::id();
      });
    }, '群体管理员中没有您！', '群体管理员并非中没有您！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11:single
    $gres = valid_key(11, self::$groups2_AdminuidMe_single, Group::fulltableid(), $groups, $keys, $vid, function (Collection $groups) {
      return $groups->sum(function (Group $group) {
        return $group->adminuid == Auth::id() ? 1 : 0;
      }) == 1;
    }, '群体管理员是您的有1个！', '群体管理员并是您的并非有1个！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 12:any
    $gres = valid_key(12, self::$groups2_AdminuidMe_any, Group::fulltableid(), $groups, $keys, $vid, function (Collection $groups) {
      return $groups->contains(function (Group $group) {
        return $group->adminuid == Auth::id();
      });
    }, '群体管理员中没有您！', '群体管理员并非中没有您！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 14:all
    $gres = valid_key(14, self::$groups2_AdminuidMe_all, Group::fulltableid(), $groups, $keys, $vid, function (Collection $groups) {
      return $groups->every(function (Group $group) {
        return $group->adminuid == Auth::id();
      });
    }, '群体管理员都是您！', '群体管理员并非都是您！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.2 Isenable 20-29
    if (env('APP_NAME') == 'Org') {
      // 2.2.1 IsenableY 20-24
      // 20:no
      $gres = valid_key(20, self::$groups2_IsenableY_no, Group::fulltableid(), $groups, $keys, $vid, function (Collection $groups) {
        return $groups->every(function (Group $group) {
          return $group->isenable != 'y';
        });
      }, '群体都未启用！', '群体并非都未启用！');
      if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
      // 21:single
      $gres = valid_key(21, self::$groups2_IsenableY_single, Group::fulltableid(), $groups, $keys, $vid, function (Collection $groups) {
        return $groups->sum(function (Group $group) {
          return $group->isenable == 'y' ? 1 : 0;
        }) == 1;
      }, '群体启用的有1个！', '群体启用的并非有1个！');
      if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
      // 22:any
      $gres = valid_key(22, self::$groups2_IsenableY_any, Group::fulltableid(), $groups, $keys, $vid, function (Collection $groups) {
        return $groups->contains(function (Group $group) {
          return $group->isenable == 'y';
        });
      }, '群体存在启用的！', '群体并非存在启用的！');
      if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
      // 24:all
      $gres = valid_key(24, self::$groups2_IsenableY_all, Group::fulltableid(), $groups, $keys, $vid, function (Collection $groups) {
        return $groups->every(function (Group $group) {
          return $group->isenable == 'y';
        });
      }, '群体都启用！', '群体并非都启用！');
      if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

      // 2.2.2 IsenableN 25-29
      // 25:no
      $gres = valid_key(25, self::$groups2_IsenableN_no, Group::fulltableid(), $groups, $keys, $vid, function (Collection $groups) {
        return $groups->every(function (Group $group) {
          return $group->isenable != 'n';
        });
      }, '群体都未禁用！', '群体并非都未禁用！');
      if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
      // 26:single
      $gres = valid_key(26, self::$groups2_IsenableN_single, Group::fulltableid(), $groups, $keys, $vid, function (Collection $groups) {
        return $groups->sum(function (Group $group) {
          return $group->isenable == 'n' ? 1 : 0;
        }) == 1;
      }, '群体禁用的有1个！', '群体禁用的并非有1个！');
      if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
      // 27:any
      $gres = valid_key(27, self::$groups2_IsenableN_any, Group::fulltableid(), $groups, $keys, $vid, function (Collection $groups) {
        return $groups->contains(function (Group $group) {
          return $group->isenable == 'n';
        });
      }, '群体存在禁用的！', '群体并非存在禁用的！');
      if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
      // 29:all
      $gres = valid_key(29, self::$groups2_IsenableN_all, Group::fulltableid(), $groups, $keys, $vid, function (Collection $groups) {
        return $groups->every(function (Group $group) {
          return $group->isenable == 'n';
        });
      }, '群体都禁用！', '群体并非都禁用！');
      if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    }
    // 2.3 Orgclientsystemid 30-34
    // 31:single
    $OrgclientsystemidSingle = $keys->contains(self::$groups2_Orgclientsystemid_single);
    $gres = valid_key(31, self::$groups2_Orgclientsystemid_single, Group::fulltableid(), $groups, $keys, $vid, function (Collection $groups) {
      return $groups->pluck('orgclientsystemid')->unique()->count() == 1;
    }, '所有群体隶属于同一部门应用系统！', '所有群体并非隶属于同一部门应用系统！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 34:all
    $gres = valid_key(34, self::$groups2_Orgclientsystemid_all, Group::fulltableid(), $groups, $keys, $vid, function (Collection $groups) {
      return $groups->pluck('orgclientsystemid')->unique()->count() == $groups->count();
    }, '所有群体隶属于同一部门应用系统！', '所有群体并非隶属于同一部门应用系统！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.4 Roleid 40-44
    // 41:single
    $RoleidSingle = $keys->contains(self::$groups2_Roleid_single);
    $gres = valid_key(41, self::$groups2_Roleid_single, Group::fulltableid(), $groups, $keys, $vid, function (Collection $groups) {
      return $groups->pluck('roleid')->unique()->count() == 1;
    }, '所有群体隶具有相同角色！', '所有群体并非隶具有相同角色！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 44:all
    $gres = valid_key(44, self::$groups2_Roleid_all, Group::fulltableid(), $groups, $keys, $vid, function (Collection $groups) {
      return $groups->pluck('roleid')->unique()->count() == $groups->count();
    }, '所有群体具有不同角色！', '所有群体并非具有不同角色！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.4 Isfreezed 100-109
    if (env('APP_NAME') == 'Org') {
      // 2.4.1 IsfreezedY 100-104
      // 100:no
      $gres = valid_key(100, self::$groups2_IsfreezedY_no, Group::fulltableid(), $groups, $keys, $vid, function (Collection $groups) {
        return $groups->every(function (Group $group) {
          return $group->isfreezed != 'y';
        });
      }, '群体都未冻结！', '群体并非都未冻结！');
      if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
      // 101:single
      $gres = valid_key(101, self::$groups2_IsfreezedY_single, Group::fulltableid(), $groups, $keys, $vid, function (Collection $groups) {
        return $groups->sum(function (Group $group) {
          return $group->isfreezed == 'y' ? 1 : 0;
        }) == 1;
      }, '群体冻结的有1个！', '群体冻结的并非有1个！');
      if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
      // 102:any
      $gres = valid_key(102, self::$groups2_IsfreezedY_any, Group::fulltableid(), $groups, $keys, $vid, function (Collection $groups) {
        return $groups->contains(function (Group $group) {
          return $group->isfreezed == 'y';
        });
      }, '群体存在冻结的！', '群体并非存在冻结的！');
      if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
      // 104:all
      $gres = valid_key(104, self::$groups2_IsfreezedY_all, Group::fulltableid(), $groups, $keys, $vid, function (Collection $groups) {
        return $groups->every(function (Group $group) {
          return $group->isfreezed == 'y';
        });
      }, '群体都冻结！', '群体并非都冻结！');
      if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

      // 2.4.2 Isfreezed 105-109
      // 105:no
      $gres = valid_key(105, self::$groups2_IsfreezedN_no, Group::fulltableid(), $groups, $keys, $vid, function (Collection $groups) {
        return $groups->every(function (Group $group) {
          return $group->isfreezed != 'n';
        });
      }, '群体都未解冻！', '群体并非都未解冻！');
      if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
      // 106:single
      $gres = valid_key(106, self::$groups2_IsfreezedN_single, Group::fulltableid(), $groups, $keys, $vid, function (Collection $groups) {
        return $groups->sum(function (Group $group) {
          return $group->isfreezed == 'n' ? 1 : 0;
        }) == 1;
      }, '群体解冻的有1个！', '群体解冻的并非有1个！');
      if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
      // 107:any
      $gres = valid_key(107, self::$groups2_IsfreezedN_any, Group::fulltableid(), $groups, $keys, $vid, function (Collection $groups) {
        return $groups->contains(function (Group $group) {
          return $group->isfreezed == 'n';
        });
      }, '群体存在解冻的！', '群体并非存在解冻的！');
      if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
      // 109:all
      $gres = valid_key(109, self::$groups2_IsfreezedN_all, Group::fulltableid(), $groups, $keys, $vid, function (Collection $groups) {
        return $groups->every(function (Group $group) {
          return $group->isfreezed == 'n';
        });
      }, '群体都解冻！', '群体并非都解冻！');
      if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    }

    // 3
    rmcolval($keys, self::${$taggedtable . '_default'});
    if (validtable($keys, $taggedtable)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4
    // 203.11.orgclientsystemById
    if ($OrgclientsystemidSingle) {
      $gres_orgclientsystemById = $this->validate_orgclientsystemById($groups->first()->orgclientsystemid, $keys);
      if ($gres_orgclientsystemById && !$gres_orgclientsystemById->issuccess()) {
        return $gres_orgclientsystemById;
      }
    }
    // 112.11.grouproleById
    if ($RoleidSingle) {
      $gres_grouproleById = $this->validate_grouproleById($groups->first()->roleid, $keys);
      if ($gres_grouproleById && !$gres_grouproleById->issuccess()) {
        return $gres_grouproleById;
      }
    }

    // 5
    return $this->respond_success(0, '多个群体验证成功！');
  }
}
