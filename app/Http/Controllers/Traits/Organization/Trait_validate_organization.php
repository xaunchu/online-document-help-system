<?php

/**
 * 该文件由Org项目维护
 *
 * @version 20240827
 * @version 20231212
 */

namespace App\Http\Controllers\Traits\Organization;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Organization;
use GResponse;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Auth;

// 201.1
trait Trait_validate_organization
{
  use Trait_common;
  abstract protected function validate_tagById(int $tagid, Collection $keys): ?GResponse;
  abstract protected function validate_orgclientsystemsByOrgid(int $orgid, Collection $keys): ?GResponse;
  static
    $organizations1_default = 'organizations1_default',
    // 1
    $organizations1_AdminuidMe_isnt = 'organizations1_AdminuidMe_isnt', // #15
    $organizations1_AdminuidMe_is   = 'organizations1_AdminuidMe_is',   // #16
    // 2
    $organizations1_IsenableY_isnt  = 'organizations1_IsenableY_isnt',  // #20  **
    $organizations1_IsenableY_is    = 'organizations1_IsenableY_is',    // #21  **
    $organizations1_IsenableN_isnt  = 'organizations1_IsenableN_isnt',  // #25  **
    $organizations1_IsenableN_is    = 'organizations1_IsenableN_is';    // #26  **
  protected function validate_organization(Organization $organization, Collection $keys): ?GResponse
  {
    // 1
    $vid = 1;
    $taggedtable = Organization::table . $vid;
    if (!validtable($keys, $taggedtable)) {
      return null;
    }
    valid_keys(['Org'], $keys, [
      self::$organizations1_IsenableY_isnt,
      self::$organizations1_IsenableY_is,
      self::$organizations1_IsenableN_isnt,
      self::$organizations1_IsenableN_is,
    ], __FILE__, __LINE__);

    // 2
    // 2.1 AdminuidMe 15-16
    // 15:isnt
    $gres = valid_key(15, self::$organizations1_AdminuidMe_isnt, Organization::fulltableid(), $organization, $keys, $vid, function (Organization $organization) {
      return $organization->adminuid != Auth::id();
    }, '您不是部门管理员！', '您并非不是部门管理员！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 16:is
    $gres = valid_key(16, self::$organizations1_AdminuidMe_is, Organization::fulltableid(), $organization, $keys, $vid, function (Organization $organization) {
      return $organization->adminuid == Auth::id();
    }, '您是部门管理员！', '您并不是部门管理员！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.2 Isenable 20-29
    // 2.2.1 IsenableY 20-24
    // 20:isnt
    $gres = valid_key(20, self::$organizations1_IsenableY_isnt, Organization::fulltableid(), $organization, $keys, $vid, function (Organization $organization) {
      return $organization->isenable != 'y';
    }, '部门未启用！', '部门并非未启用！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 21:is
    $gres = valid_key(21, self::$organizations1_IsenableY_is, Organization::fulltableid(), $organization, $keys, $vid, function (Organization $organization) {
      return $organization->isenable == 'y';
    }, '部门启用！', '部门并未启用！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 2.2.2 IsenableN 25-29
    // 25
    $gres = valid_key(25, self::$organizations1_IsenableN_isnt, Organization::fulltableid(), $organization, $keys, $vid, function (Organization $organization) {
      return $organization->isenable != 'n';
    }, '部门未禁用！', '部门并非未禁用！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 26
    $gres = valid_key(26, self::$organizations1_IsenableN_is, Organization::fulltableid(), $organization, $keys, $vid, function (Organization $organization) {
      return $organization->isenable == 'n';
    }, '部门已禁用！', '部门并非已禁用！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${$taggedtable . '_default'});
    if (validtable($keys, $taggedtable)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4
    // 4.1 TagById
    $gres_tagById = $this->validate_tagById($organization->tagid, $keys);
    if ($gres_tagById && !$gres_tagById->issuccess()) {
      return $gres_tagById;
    }
    // 4.2 OrgclientsystemsByOrgid
    $gres_orgclientsystemsByOrgid = $this->validate_orgclientsystemsByOrgid($organization->id, $keys);
    if ($gres_orgclientsystemsByOrgid && !$gres_orgclientsystemsByOrgid->issuccess()) {
      return $gres_orgclientsystemsByOrgid;
    }

    // 5
    return $this->respond_success(0, '单个部门验证成功！');
  }
}
