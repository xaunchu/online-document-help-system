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

trait Trait_validate_organizationById
{
  use Trait_common;
  abstract
  protected function validate_organization(Organization $organization, Collection $keys): ?GResponse;
  static
    $organizations11_default = 'organizations11_default',
    $organizations11_nonexistent = 'organizations11_nonexistent',  // #010
    $organizations11_existent    = 'organizations11_existent';     // #011
  protected function validate_organizationById(int $orgid, Collection $keys): ?GResponse
  {
    $vid = 11;
    $taggedtable = Organization::table . $vid;
    // 1
    if (!validtable($keys, $taggedtable)) {
      return null;
    }

    // 2
    $organization = Organization::find($orgid);
    // 10:nonexistent
    $gres = valid_key(10, self::$organizations11_nonexistent, Organization::fulltableid(), $organization, $keys, $vid, function (?Organization $organization) {
      return empty($organization);
    }, '部门不存在！', '部门并非不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11:existent
    $gres = valid_key(11, self::$organizations11_existent, Organization::fulltableid(), $organization, $keys, $vid, function (?Organization $organization) {
      return !empty($organization);
    }, '部门存在！', '部门并不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${$taggedtable . '_default'});
    if (validtable($keys, $taggedtable)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4
    if ($organization) {
      $gres_organization = $this->validate_organization($organization, $keys);
      if ($gres_organization && !$gres_organization->issuccess()) {
        return $gres_organization;
      }
    }

    // 5
    return $this->respond_success(0, '根据部门编号获取单个部门验证成功');
  }
}
