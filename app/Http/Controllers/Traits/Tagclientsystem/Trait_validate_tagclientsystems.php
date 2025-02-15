<?php

/**
 * 该文件由Xauth项目维护
 *
 * @version 20240827
 * @version 20240204
 * 管理员字段adminuuid改为adminuid
 * @version 20231219
 * @version 20231212
 */

namespace App\Http\Controllers\Traits\Tagclientsystem;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Tagclientsystem;
use GResponse;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Auth;

trait Trait_validate_tagclientsystems
{
  use Trait_common;
  static
    $tagclientsystems2_default = 'tagclientsystems2_default',
    $tagclientsystems2_AdminuidMe_no     = 'tagclientsystems2_AdminuidMe_no',     // #010
    $tagclientsystems2_AdminuidMe_single = 'tagclientsystems2_AdminuidMe_single', // #011
    $tagclientsystems2_AdminuidMe_any    = 'tagclientsystems2_AdminuidMe_any',    // #012
    $tagclientsystems2_AdminuidMe_all    = 'tagclientsystems2_AdminuidMe_all',    // #014
    $tagclientsystems2_Tagid_single = 'tagclientsystems2_Tagid_single',   // #031
    $tagclientsystems2_Tagid_all    = 'tagclientsystems2_Tagid_all';      // #033

  protected function validate_tagclientsystems(Collection $tagclientsystems, Collection $keys): ?GResponse
  {
    $vid = 2;
    $taggedtable = Tagclientsystem::table . $vid;
    // 1
    if (!validtable($keys, 'tagclientsystems2')) {
      return null;
    }

    // 2
    // 2.1 AdminuidMe 10-14
    // 10:no
    $gres = valid_key(10, self::$tagclientsystems2_AdminuidMe_no, Tagclientsystem::fulltableid(), $tagclientsystems, $keys, $vid, function (Collection $tagclientsystems) {
      return $tagclientsystems->every(function (Tagclientsystem $tagclientsystem) {
        return $tagclientsystem->adminuid != Auth::id();
      });
    }, '单位应用系统管理员都不是您！', '单位应用系统管理员并非都不是您！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11:single
    $gres = valid_key(11, self::$tagclientsystems2_AdminuidMe_single, Tagclientsystem::fulltableid(), $tagclientsystems, $keys, $vid, function (Collection $tagclientsystems) {
      return $tagclientsystems->sum(function (Tagclientsystem $tagclientsystem) {
        return $tagclientsystem->adminuid == Auth::id() ? 1 : 0;
      }) == 1;
    }, '单位应用系统管理员有1个是您！', '单位应用系统管理员并非有1个是您！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 12:any
    $gres = valid_key(12, self::$tagclientsystems2_AdminuidMe_any, Tagclientsystem::fulltableid(), $tagclientsystems, $keys, $vid, function (Collection $tagclientsystems) {
      return $tagclientsystems->contains(function (Tagclientsystem $tagclientsystem) {
        return $tagclientsystem->adminuid == Auth::id();
      });
    }, '单位应用系统管理员中有您！', '单位应用系统管理员中并没有您！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 14:all
    $gres = valid_key(14, self::$tagclientsystems2_AdminuidMe_all, Tagclientsystem::fulltableid(), $tagclientsystems, $keys, $vid, function (Collection $tagclientsystems) {
      return $tagclientsystems->every(function (Tagclientsystem $tagclientsystem) {
        return $tagclientsystem->adminuid == Auth::id();
      });
    }, '单位应用系统管理员全是您！', '单位应用系统管理员并非全是您！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.2 Tagid 31-34
    // 31:single
    $gres = valid_key(31, self::$tagclientsystems2_Tagid_single, Tagclientsystem::fulltableid(), $tagclientsystems, $keys, $vid, function (Collection $tagclientsystems) {
      return $tagclientsystems->pluck('tagid')->unique()->count() == 1;
    }, '所有单位应用系统隶属于同一单位！', '所有单位应用系统并非隶属于同一单位！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 34:all
    $gres = valid_key(34, self::$tagclientsystems2_Tagid_all, Tagclientsystem::fulltableid(), $tagclientsystems, $keys, $vid, function (Collection $tagclientsystems) {
      return $tagclientsystems->pluck('tagid')->unique()->count() == $tagclientsystems->count();
    }, '所有单位应用系统隶属于不同单位！', '所有单位应用系统并非隶属于不同单位！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${$taggedtable . '_default'});
    if (validtable($keys, $taggedtable)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4

    // 5
    return $this->respond_success(0, '多个单位应用系统验证成功！');
  }
}
