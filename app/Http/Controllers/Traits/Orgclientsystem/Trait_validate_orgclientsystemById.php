<?php

namespace App\Http\Controllers\Traits\Orgclientsystem;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Orgclientsystem;
use GResponse;
use Illuminate\Support\Collection;

trait Trait_validate_orgclientsystemById
{
  use Trait_common;
  abstract
  protected function validate_orgclientsystem(Orgclientsystem $orgclientsystem, Collection $keys): ?GResponse;
  static
    $orgclientsystems11_default = 'orgclientsystems11_default',
    $orgclientsystems11_nonexistent = 'orgclientsystems11_nonexistent', // #010
    $orgclientsystems11_existent    = 'orgclientsystems11_existent';    // #011
  protected function validate_orgclientsystemById(int $orgclientsystemid, Collection $keys): ?GResponse
  {
    $vid = 11;
    $taggedtable = Orgclientsystem::table . $vid;
    // 1
    if (!validtable($keys, $taggedtable)) {
      return null;
    }

    // 2
    $orgclientsystem = Orgclientsystem::find($orgclientsystemid);
    // 10.nonexistent
    $gres = valid_key(10, self::$orgclientsystems11_nonexistent, Orgclientsystem::fulltableid(), $orgclientsystem, $keys, $vid, function (Orgclientsystem $orgclientsystem) {
      return empty($orgclientsystem);
    }, '部门应用系统不存在！', '部门应用系统并非不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11.existent
    $gres = valid_key(11, self::$orgclientsystems11_existent, Orgclientsystem::fulltableid(), $orgclientsystem, $keys, $vid, function (Orgclientsystem $orgclientsystem) {
      return !empty($orgclientsystem);
    }, '部门应用系统存在！', '部门应用系统并不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${$taggedtable . '_default'});
    if (validtable($keys, $taggedtable)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4
    if ($orgclientsystem) {
      $gres_orgclientsystem = $this->validate_orgclientsystem($orgclientsystem, $keys);
      if ($gres_orgclientsystem && !$gres_orgclientsystem->issuccess()) {
        return $gres_orgclientsystem;
      }
    }

    // 5
    return $this->respond_success(0, '根据部门应用系统编号获取单个部门应用系统验证成功');
  }
}
