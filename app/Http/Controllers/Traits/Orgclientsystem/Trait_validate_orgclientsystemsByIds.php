<?php

namespace App\Http\Controllers\Traits\Orgclientsystem;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Orgclientsystem;
use GResponse;
use Illuminate\Support\Collection;

trait Trait_validate_orgclientsystemsByIds
{
  use Trait_common;
  use Trait_validate_orgclientsystems;
  static
    $orgclientsystems21_default = 'orgclientsystems21_default',
    $orgclientsystems21_no     = 'orgclientsystems21_no',     // #010
    $orgclientsystems21_single = 'orgclientsystems21_single', // #011
    $orgclientsystems21_any    = 'orgclientsystems21_any',    // #012
    $orgclientsystems21_all    = 'orgclientsystems21_all';    // #014
  protected function validate_orgclientsystemsByIds(array $orgclientsystemids, Collection $keys): ?GResponse
  {
    $vid = 21;
    $taggedtable = Orgclientsystem::table . $vid;
    // 1
    if (!validtable($keys, $taggedtable)) {
      return null;
    }

    // 2
    $orgclientsystems = Orgclientsystem::find($orgclientsystemids);
    // 10.no
    $gres = valid_key(10, self::$orgclientsystems21_no, Orgclientsystem::fulltableid(), $orgclientsystems, $keys, $vid, function (Collection $orgclientsystems) {
      return $orgclientsystems->isEmpty();
    }, '部门应用系统不存在！', '部门应用系统并非不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11.single
    $gres = valid_key(11, self::$orgclientsystems21_single, Orgclientsystem::fulltableid(), $orgclientsystems, $keys, $vid, function (Collection $orgclientsystems) {
      return $orgclientsystems->count() == 1;
    }, '存在1个部门应用系统！', '并非存在1个部门应用系统！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 12.any
    $gres = valid_key(12, self::$orgclientsystems21_any, Orgclientsystem::fulltableid(), $orgclientsystems, $keys, $vid, function (Collection $orgclientsystems) {
      return $orgclientsystems->isNotEmpty();
    }, '存在部门应用系统！', '并不存在部门应用系统！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 14.all
    $gres = valid_key(14, self::$orgclientsystems21_all, Orgclientsystem::fulltableid(), $orgclientsystems, $keys, $vid, function (Collection $orgclientsystems) use ($orgclientsystemids) {
      return $orgclientsystems->count() == count($orgclientsystemids);
    }, '所有部门应用系统都存在！', '所有部门应用系统并非都存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${$taggedtable . '_default'});
    if (validtable($keys, $taggedtable)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4
    if ($orgclientsystems->isNotEmpty()) {
      $gres_orgclientsystems = $this->validate_orgclientsystems($orgclientsystems, $keys);
      if ($gres_orgclientsystems && !$gres_orgclientsystems->issuccess()) {
        return $gres_orgclientsystems;
      }
    }

    // 5
    return $this->respond_success(0, '根据多个部门应用系统编号验证多个部门应用系统成功！');
  }
}
