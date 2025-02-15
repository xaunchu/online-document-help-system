<?php

/**
 * 该文件由Xauth项目维护
 *
 * @version 20240827
 * @version 20231219
 * @version 20231212
 */

namespace App\Http\Controllers\Traits\Tagclientsystem;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Tagclientsystem;
use GResponse;
use Illuminate\Support\Collection;

trait Trait_validate_tagclientsystemById
{
  use Trait_common;
  abstract protected function validate_tagclientsystem(Tagclientsystem $tagclientsystem, Collection $keys): ?GResponse;
  static
    $tagclientsystems11_default = 'tagclientsystems11_default',
    $tagclientsystems11_nonexistent = 'tagclientsystems11_nonexistent', // #010
    $tagclientsystems11_existent    = 'tagclientsystems11_existent';    // #011
  protected function validate_tagclientsystemById(int $tagclientsystemid, Collection $keys): ?GResponse
  {
    $vid = 11;
    $taggedtable = Tagclientsystem::table . $vid;
    // 1
    if (!validtable($keys, $taggedtable)) {
      return null;
    }

    // 2
    $tagclientsystem = Tagclientsystem::find($tagclientsystemid);
    // 10:nonexistent
    $gres = valid_key(10, self::$tagclientsystems11_nonexistent, Tagclientsystem::fulltableid(), $tagclientsystem, $keys, $vid, function (Tagclientsystem $tagclientsystem) {
      return empty($tagclientsystem);
    }, '单位应用系统不存在！', '单位应用系统并非不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11:existent
    $gres = valid_key(11, self::$tagclientsystems11_existent, Tagclientsystem::fulltableid(), $tagclientsystem, $keys, $vid, function (Tagclientsystem $tagclientsystem) {
      return !empty($tagclientsystem);
    }, '单位应用系统存在！', '单位应用系统并不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${$taggedtable . '_default'});
    if (validtable($keys, $taggedtable)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4
    if ($tagclientsystem) {
      $gres_tagclientsystem = $this->validate_tagclientsystem($tagclientsystem, $keys);
      if ($gres_tagclientsystem && !$gres_tagclientsystem->issuccess()) {
        return $gres_tagclientsystem;
      }
    }

    // 5
    return $this->respond_success(0, '根据单位应用系统编号获取单个单位应用系统验证成功');
  }
}
