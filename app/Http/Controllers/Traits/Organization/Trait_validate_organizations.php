<?php

/**
 * 该文件由Org项目维护
 *
 * @version 20240901
 * @version 20240827
 * @version 20231212
 */

namespace App\Http\Controllers\Traits\Organization;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Organization;
use GResponse;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Auth;

trait Trait_validate_organizations
{
  use Trait_common;
  abstract protected function validate_organizationById(int $orgid, Collection $keys): ?GResponse;
  abstract protected function validate_tagById(int $tagid, Collection $keys): ?GResponse;
  static
    $organizations2_default = 'organizations2_default',
    // 1
    $organizations2_AdminuidMe_no     = 'organizations2_AdminuidMe_no',       // #10
    $organizations2_AdminuidMe_single = 'organizations2_AdminuidMe_single',   // #11
    $organizations2_AdminuidMe_any    = 'organizations2_AdminuidMe_any',      // #12
    $organizations2_AdminuidMe_all    = 'organizations2_AdminuidMe_all',      // #14
    // 2
    // 2.1
    $organizations2_IsenableY_no     = 'organizations2_IsenableY_no',       // #20
    $organizations2_IsenableY_single = 'organizations2_IsenableY_single',   // #21
    $organizations2_IsenableY_any    = 'organizations2_IsenableY_any',      // #22
    $organizations2_IsenableY_all    = 'organizations2_IsenableY_all',      // #24
    // 2.2
    $organizations2_IsenableN_no     = 'organizations2_IsenableN_no',       // #25
    $organizations2_IsenableN_single = 'organizations2_IsenableN_single',   // #26
    $organizations2_IsenableN_any    = 'organizations2_IsenableN_any',      // #27
    $organizations2_IsenableN_all    = 'organizations2_IsenableN_all',      // #29
    // 3
    $organizations2_Fid_single  = 'organizations2_Fid_single',    // 31
    $organizations2_Fid_all     = 'organizations2_Fid_all',       // 34
    // 4
    $organizations2_FidNull_no     = 'organizations2_FidNull_no',       // #35
    $organizations2_FidNull_single = 'organizations2_FidNull_single',   // #36
    $organizations2_FidNull_any    = 'organizations2_FidNull_any',      // #37
    $organizations2_FidNull_all    = 'organizations2_FidNull_all',      // #39
    // 5
    $organizations2_Tagid_single  = 'organizations2_Tagid_single',    // 41
    $organizations2_Tagid_all     = 'organizations2_Tagid_all';       // 44

  protected function validate_organizations(Collection $organizations, Collection $keys): ?GResponse
  {
    $vid = 2;
    $taggedtable = Organization::table . $vid;
    // 1
    if (!validtable($keys, $taggedtable)) {
      return null;
    }
    valid_keys(['Org'], $keys, [
      self::$organizations2_IsenableY_no,
      self::$organizations2_IsenableY_single,
      self::$organizations2_IsenableY_any,
      self::$organizations2_IsenableY_all,
      self::$organizations2_IsenableN_no,
      self::$organizations2_IsenableN_single,
      self::$organizations2_IsenableN_any,
      self::$organizations2_IsenableN_all,
    ], __FILE__, __LINE__);

    // 2
    // 2:1 AdminuidMe 10-14
    // 10:no
    $gres = valid_key(10, self::$organizations2_AdminuidMe_no, Organization::fulltableid(), $organizations, $keys, $vid, function (Collection $organizations) {
      return $organizations->every(function (Organization $organization) {
        return $organization->adminuid != Auth::id();
      });
    }, '部门管理员都不是您！', '部门管理员并非都不是您！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11:single
    $gres = valid_key(11, self::$organizations2_AdminuidMe_single, Organization::fulltableid(), $organizations, $keys, $vid, function (Collection $organizations) {
      return $organizations->sum(function (Organization $organization) {
        return $organization->adminuid == Auth::id() ? 1 : 0;
      }) == 1;
    }, '管理员是您的部门有1个！', '管理员是您的部门并非有1个！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 12:any
    $gres = valid_key(12, self::$organizations2_AdminuidMe_any, Organization::fulltableid(), $organizations, $keys, $vid, function (Collection $organizations) {
      return $organizations->contains(function (Organization $organization) {
        return $organization->adminuid == Auth::id();
      });
    }, '管理员是您的部门存在！', '管理员是您的部门并不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 14:all
    $gres = valid_key(14, self::$organizations2_AdminuidMe_all, Organization::fulltableid(), $organizations, $keys, $vid, function (Collection $organizations) {
      return $organizations->every(function (Organization $organization) {
        return $organization->adminuid == Auth::id();
      });
    }, '部门管理员都是您！', '部门管理员并非都是您！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2:2 Isenable 20-29
    // 2:2.1 IsenableY 20-24
    // 20
    $gres = valid_key(20, self::$organizations2_IsenableY_no, Organization::fulltableid(), $organizations, $keys, $vid, function (Collection $organizations) {
      return $organizations->doesntContain(function (Organization $organization) {
        return $organization->isenable == 'y';
      });
    }, '启禁用为启用的部门不存在！', '启禁用为启用的部门并非不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 21
    $gres = valid_key(21, self::$organizations2_IsenableY_single, Organization::fulltableid(), $organizations, $keys, $vid, function (Collection $organizations) {
      return $organizations->sum(function (Organization $organization) {
        return $organization->isenable == 'y' ? 1 : 0;
      }) == 1;
    }, '启禁用为启用的部门有1个！', '启禁用为启用的部门并非有1个！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 22
    $gres = valid_key(22, self::$organizations2_IsenableY_any, Organization::fulltableid(), $organizations, $keys, $vid, function (Collection $organizations) {
      return $organizations->contains(function (Organization $organization) {
        return $organization->isenable == 'y';
      });
    }, '启禁用为启用的部门存在！', '启禁用为启用的部门并不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 24
    $gres = valid_key(24, self::$organizations2_IsenableY_all, Organization::fulltableid(), $organizations, $keys, $vid, function (Collection $organizations) {
      return $organizations->every(function (Organization $organization) {
        return $organization->isenable == 'y';
      });
    }, '所有的部门的启禁用都是启用！', '并非所有的部门的启禁用都是启用！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 2:2.2 IsenableN 25-29

    // 2:3 Fid 31-34
    // 31:single
    $gres = valid_key(31, self::$organizations2_Fid_single, Organization::fulltableid(), $organizations, $keys, $vid, function (Collection $organizations) {
      return $organizations->pluck('fid')->unique()->count() == 1;
    }, '所有部门隶属于同一父部门！', '并非所有部门隶属于同一父部门！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    $Fid_single = $keys->contains(self::$organizations2_Fid_single) && $gres->issuccess();
    // 34:all
    $gres = valid_key(34, self::$organizations2_Fid_all, Organization::fulltableid(), $organizations, $keys, $vid, function (Collection $organizations) {
      return $organizations->pluck('fid')->unique()->count() == $organizations->count();
    }, '所有部门隶属于不同父部门！', '并非所有部门隶属于不同父部门！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2:4 FidNull 35-39
    // 35:no
    $gres = valid_key(35, self::$organizations2_FidNull_no, Organization::fulltableid(), $organizations, $keys, $vid, function (Collection $organizations) {
      return $organizations->every(function (Organization $organization) {
        return $organization->fid != null;
      });
    }, '所有部门都不是顶层部门！', '并非所有部门都是顶层部门！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    $FidNull_no = $keys->contains(self::$organizations2_FidNull_no) && $gres->issuccess();
    // 36:single
    $gres = valid_key(36, self::$organizations2_FidNull_single, Organization::fulltableid(), $organizations, $keys, $vid, function (Collection $organizations) {
      return $organizations->sum(function (Organization $organization) {
        return $organization->fid == null ? 1 : 0;
      }) == 1;
    }, '顶层部门有1个！', '顶层部门并非有1个！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 37:any
    $gres = valid_key(37, self::$organizations2_FidNull_any, Organization::fulltableid(), $organizations, $keys, $vid, function (Collection $organizations) {
      return $organizations->contains(function (Organization $organization) {
        return $organization->fid == null;
      });
    }, '顶层部门存在！', '顶层部门并不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 39:all
    $gres = valid_key(39, self::$organizations2_FidNull_all, Organization::fulltableid(), $organizations, $keys, $vid, function (Collection $organizations) {
      return $organizations->every(function (Organization $organization) {
        return $organization->fid == null;
      });
    }, '所有部门都是顶层部门！', '并非所有部门都是顶层部门！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2:5. Tagid 41-44
    // 41:single
    $gres = valid_key(41, self::$organizations2_Tagid_single, Organization::fulltableid(), $organizations, $keys, $vid, function (Collection $organizations) {
      return $organizations->pluck('tagid')->unique()->count() == 1;
    }, '所有部门隶属于同一单位！', '并非所有部门隶属于同一单位！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    $Tagid_single = $keys->contains(self::$organizations2_Tagid_single) && $gres->issuccess();

    // 44:all
    $gres = valid_key(44, self::$organizations2_Tagid_all, Organization::fulltableid(), $organizations, $keys, $vid, function (Collection $organizations) {
      return $organizations->pluck('tagid')->unique()->count() == $organizations->count();
    }, '所有部门隶属于不同单位！', '并非所有部门隶属于不同单位！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${$taggedtable . '_default'});
    if (validtable($keys, $taggedtable)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4
    // 4.1 organizationById
    if ($FidNull_no && $Fid_single) {
      $gres_organizationById = $this->validate_organizationById($organizations->first()->fid, $keys);
      if ($gres_organizationById && !$gres->issuccess()) {
        return $gres_organizationById;
      }
    }
    // 4.2 tagById
    if ($Tagid_single) {
      $gres_tagById = $this->validate_tagById($organizations->first()->tagid, $keys);
      if ($gres_tagById && !$gres_tagById->issuccess()) {
        return $gres_tagById;
      }
    }

    // 5
    return $this->respond_success(0, '多个部门验证成功！');
  }
}
