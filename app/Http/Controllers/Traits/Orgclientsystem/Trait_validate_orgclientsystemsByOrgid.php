<?php

namespace App\Http\Controllers\Traits\Orgclientsystem;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Orgclientsystem;
use GResponse;
use Illuminate\Support\Collection;

trait Trait_validate_orgclientsystemsByOrgid
{
  use Trait_common;
  abstract
  protected function validate_orgclientsystems(Collection $orgclientsystems, Collection $keys): ?GResponse;
  static
    $orgclientsystems22_default = 'orgclientsystems22_default',
    $orgclientsystems22_no     = 'orgclientsystems22_no',     // #010
    $orgclientsystems22_single = 'orgclientsystems22_single', // #011
    $orgclientsystems22_any    = 'orgclientsystems22_any';    // #012
  protected function validate_orgclientsystemsByOrgid(int $orgid, Collection $keys): ?GResponse
  {
    $vid = 22;
    $taggedtable = Orgclientsystem::table . $vid;
    // 1
    if (!validtable($keys, $taggedtable)) {
      return null;
    }

    // 2
    $orgclientsystems = Orgclientsystem::where('orgid', $orgid)->get();
    // 10.no
    $gres = valid_key(10, self::$orgclientsystems22_no, Orgclientsystem::fulltableid(), $orgclientsystems, $keys, $vid, function (Collection $orgclientsystems) {
      return $orgclientsystems->isEmpty();
    }, '部门应用系统不存在！', '部门应用系统并非不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11.single
    $gres = valid_key(11, self::$orgclientsystems22_single, Orgclientsystem::fulltableid(), $orgclientsystems, $keys, $vid, function (Collection $orgclientsystems) {
      return $orgclientsystems->count() == 1;
    }, '存在1个部门应用系统！', '并非存在1个部门应用系统！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 12.any
    $gres = valid_key(12, self::$orgclientsystems22_any, Orgclientsystem::fulltableid(), $orgclientsystems, $keys, $vid, function (Collection $orgclientsystems) {
      return $orgclientsystems->isNotEmpty();
    }, '存在部门应用系统！', '并不存在部门应用系统！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${$taggedtable . '_default'});
    if (validtable($keys, $taggedtable)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4
    // 4.1 orgclientsystems
    $gres_orgclientsystems = $this->validate_orgclientsystems($orgclientsystems, $keys);
    if ($gres_orgclientsystems && !$gres_orgclientsystems->issuccess()) {
      return $gres_orgclientsystems;
    }

    // 5
    return $this->respond_success(0, '根据部门编号验证多个部门应用系统成功！');
  }
}
