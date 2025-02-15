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
use Illuminate\Http\Response;
use Illuminate\Support\Collection;

trait Trait_validate_organizationsByIds
{
  use Trait_common;
  use Trait_validate_organizations;
  static
    $organizations21_default = 'organizations21_default',
    $organizations21_no     = 'organizations21_no',     // #010
    $organizations21_single = 'organizations21_single', // #011
    $organizations21_any    = 'organizations21_any',    // #012
    $organizations21_all    = 'organizations21_all';    // #014
  protected function validate_organizationsByIds(array $organizationids, Collection $keys): ?Response
  {
    $vid = 21;
    $taggedtable = Organization::table . $vid;
    // 1
    if (!validtable($keys, $taggedtable)) {
      return null;
    }

    // 2
    $organizations = Organization::find($organizationids);
    // 10:no
    $gres = valid_key(10, self::$organizations21_no, Organization::fulltableid(), $organizations, $keys, $vid, function (Collection $organizations) {
      return $organizations->isEmpty();
    }, '部门不存在！', '部门并非不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11:single
    $gres = valid_key(11, self::$organizations21_single, Organization::fulltableid(), $organizations, $keys, $vid, function (Collection $organizations) {
      return $organizations->count() == 1;
    }, '部门存在1个！', '部门并非存在1个！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 12:any
    $gres = valid_key(12, self::$organizations21_any, Organization::fulltableid(), $organizations, $keys, $vid, function (Collection $organizations) {
      return $organizations->isNotEmpty();
    }, '部门存在！', '部门并不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 13:all
    $gres = valid_key(13, self::$organizations21_all, Organization::fulltableid(), $organizations, $keys, $vid, function (Collection $organizations) use ($organizationids) {
      return $organizations->count() == count($organizationids);
    }, '部门都存在！', '部门并非都存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${$taggedtable . '_default'});
    if (validtable($keys, $taggedtable)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4
    if ($organizations->isNotEmpty()) {
      $gres_organizations = $this->validate_organizations($organizations, $keys);
      if ($gres_organizations && !$gres_organizations->issuccess()) {
        return $gres_organizations;
      }
    }

    // 5
    return $this->respond_success(0, '根据多个部门编号验证多个部门成功！');
  }
}
