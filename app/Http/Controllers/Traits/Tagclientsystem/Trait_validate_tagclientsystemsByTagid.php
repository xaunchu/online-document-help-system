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

trait Trait_validate_tagclientsystemsByTagid
{
  use Trait_common;
  abstract protected function validate_tagclientsystems(Collection $tagclientsystems, Collection $keys): ?GResponse;
  static
    $tagclientsystems22_default = 'tagclientsystems22_default',
    $tagclientsystems22_no     = 'tagclientsystems22_no',     // #010
    $tagclientsystems22_single = 'tagclientsystems22_single', // #011
    $tagclientsystems22_any    = 'tagclientsystems22_any';    // #012
  protected function validate_tagclientsystemsByTagid(int $tagid, Collection $keys): ?GResponse
  {
    $vid = 22;
    $taggedtable = Tagclientsystem::table . $vid;
    // 1
    if (!validtable($keys, $taggedtable)) {
      return null;
    }

    // 2
    $tagclientsystems = Tagclientsystem::where('tagid', $tagid)->get();
    // 10:no
    $gres = valid_key(10, self::$tagclientsystems22_no, Tagclientsystem::fulltableid(), $tagclientsystems, $keys, $vid, function (Collection $tagclientsystems) {
      return $tagclientsystems->isEmpty();
    }, '单位应用系统不存在！', '单位应用系统并非不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11:single
    $gres = valid_key(11, self::$tagclientsystems22_single, Tagclientsystem::fulltableid(), $tagclientsystems, $keys, $vid, function (Collection $tagclientsystems) {
      return $tagclientsystems->count() == 1;
    }, '单位应用系统存在1个！', '单位应用系统并非存在1个！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 12:any
    $gres = valid_key(12, self::$tagclientsystems22_any, Tagclientsystem::fulltableid(), $tagclientsystems, $keys, $vid, function (Collection $tagclientsystems) {
      return $tagclientsystems->isNotEmpty();
    }, '单位应用系统存在！', '单位应用系统并不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${$taggedtable . '_default'});
    if (validtable($keys, $taggedtable)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4
    // 4.1 tagclientsystems
    if ($tagclientsystems->isNotEmpty()) {
      $gres_tagclientsystems = $this->validate_tagclientsystems($tagclientsystems, $keys);
      if ($gres_tagclientsystems && !$gres_tagclientsystems->issuccess()) {
        return $gres_tagclientsystems;
      }
    }

    // 5
    return $this->respond_success(0, '根据单位编号获取多个单位应用系统验证成功');
  }
}
