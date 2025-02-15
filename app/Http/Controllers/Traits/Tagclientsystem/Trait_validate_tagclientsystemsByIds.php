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

trait Trait_validate_tagclientsystemsByIds
{
  use Trait_common;
  use Trait_validate_tagclientsystems;
  static
    $tagclientsystems21_default = 'tagclientsystems21_default',
    $tagclientsystems21_no     = 'tagclientsystems21_no',     // #010
    $tagclientsystems21_single = 'tagclientsystems21_single', // #011
    $tagclientsystems21_any    = 'tagclientsystems21_any',    // #012
    $tagclientsystems21_all    = 'tagclientsystems21_all';    // #014
  protected function validate_tagclientsystemsByIds(array $tagclientsystemids, Collection $keys): ?GResponse
  {
    $vid = 21;
    $taggedtable = Tagclientsystem::table . $vid;
    // 1
    if (!validtable($keys, $taggedtable)) {
      return null;
    }

    // 2
    $tagclientsystems = Tagclientsystem::find($tagclientsystemids);
    // 10:no
    $gres = valid_key(10, self::$tagclientsystems21_no, Tagclientsystem::fulltableid(), $tagclientsystems, $keys, $vid, function (Collection $tagclientsystems) {
      return $tagclientsystems->isEmpty();
    }, '单位应用系统不存在！', '单位应用系统并非不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11:single
    $gres = valid_key(11, self::$tagclientsystems21_single, Tagclientsystem::fulltableid(), $tagclientsystems, $keys, $vid, function (Collection $tagclientsystems) {
      return $tagclientsystems->count() == 1;
    }, '单位应用系统存在1个！', '单位应用系统并非存在1个！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 12:any
    $gres = valid_key(12, self::$tagclientsystems21_any, Tagclientsystem::fulltableid(), $tagclientsystems, $keys, $vid, function (Collection $tagclientsystems) {
      return $tagclientsystems->isNotEmpty();
    }, '单位应用系统存在！', '单位应用系统并不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 13:all
    $gres = valid_key(13, self::$tagclientsystems21_all, Tagclientsystem::fulltableid(), $tagclientsystems, $keys, $vid, function (Collection $tagclientsystems) use ($tagclientsystemids) {
      return $tagclientsystems->count() == count($tagclientsystemids);
    }, '单位应用系统都存在！', '单位应用系统并非都存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${$taggedtable . '_default'});
    if (validtable($keys, $taggedtable)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4
    if ($tagclientsystems->isNotEmpty()) {
      $gres_tagclientsystems = $this->validate_tagclientsystems($tagclientsystems, $keys);
      if ($gres_tagclientsystems && !$gres_tagclientsystems->issuccess()) {
        return $gres_tagclientsystems;
      }
    }

    // 5
    return $this->respond_success(0, '根据多个单位应用系统编号验证多个单位应用系统成功！');
  }
}
