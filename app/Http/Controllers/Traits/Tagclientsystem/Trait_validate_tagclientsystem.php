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

trait Trait_validate_tagclientsystem
{
  use Trait_common;
  abstract protected function validate_tagById(int $tagid, Collection $keys): ?GResponse;
  abstract protected function validate_clientsystemById(int $clientsystemid, Collection $keys): ?GResponse;
  static
    $tagclientsystems1_default = 'tagclientsystems1_default',
    $tagclientsystems1_AdminuidMe_isnt = 'tagclientsystems1_AdminuidMe_isnt', // #010
    $tagclientsystems1_AdminuidMe_is   = 'tagclientsystems1_AdminuidMe_is',   // #011
    $tagclientsystems1_IsenableY_isnt = 'tagclientsystems1_IsenableY_isnt', // 20  **
    $tagclientsystems1_IsenableY_is   = 'tagclientsystems1_IsenableY_is',   // 21  **
    $tagclientsystems1_IsenableN_isnt = 'tagclientsystems1_IsenableN_isnt', // 25  **
    $tagclientsystems1_IsenableN_is   = 'tagclientsystems1_IsenableN_is';   // 26  **

  protected function validate_tagclientsystem(Tagclientsystem $tagclientsystem, Collection $keys): ?GResponse
  {
    $vid = 1;
    $taggedtable = Tagclientsystem::table . $vid;
    // 1
    if (!validtable($keys, $taggedtable)) {
      return null;
    }
    valid_keys(['Xauth'], $keys, [
      self::$tagclientsystems1_IsenableY_isnt,
      self::$tagclientsystems1_IsenableY_is,
      self::$tagclientsystems1_IsenableN_isnt,
      self::$tagclientsystems1_IsenableN_is,
    ], __FILE__, __LINE__);

    // 2
    // 2.1 AdminuidMe 10-11
    // 10:isnt
    $gres = valid_key(10, self::$tagclientsystems1_AdminuidMe_isnt, Tagclientsystem::fulltableid(), $tagclientsystem, $keys, $vid, function (Tagclientsystem $tagclientsystem) {
      return $tagclientsystem->adminuid != Auth::id();
    }, '您不是单位应用系统管理员！', '您并非不是单位应用系统管理员！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11:is
    $gres = valid_key(11, self::$tagclientsystems1_AdminuidMe_is, Tagclientsystem::fulltableid(), $tagclientsystem, $keys, $vid, function (Tagclientsystem $tagclientsystem) {
      return $tagclientsystem->adminuid == Auth::id();
    }, '您是单位应用系统管理员！', '您并非单位应用系统管理员！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.2 IsenableY/N 20-29
    // 2.2.1 IsenableY 20-21
    // 20:isnt
    $gres = valid_key(20, self::$tagclientsystems1_IsenableY_isnt, Tagclientsystem::fulltableid(), $tagclientsystem, $keys, $vid, function (Tagclientsystem $tagclientsystem) {
      return $tagclientsystem->isenable != 'y';
    }, '单位应用系统未启用！', '单位应用系统并非未启用！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 21:is
    $gres = valid_key(21, self::$tagclientsystems1_IsenableY_is, Tagclientsystem::fulltableid(), $tagclientsystem, $keys, $vid, function (Tagclientsystem $tagclientsystem) {
      return $tagclientsystem->isenable == 'y';
    }, '单位应用系统启用！', '单位应用系统并非启用！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.2.2 IsenableN 25-26
    // 25:isnt
    $gres = valid_key(25, self::$tagclientsystems1_IsenableN_isnt, Tagclientsystem::fulltableid(), $tagclientsystem, $keys, $vid, function (Tagclientsystem $tagclientsystem) {
      return $tagclientsystem->isenable != 'n';
    }, '单位应用系统未禁用！', '单位应用系统并非未禁用！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 26:is
    $gres = valid_key(26, self::$tagclientsystems1_IsenableN_is, Tagclientsystem::fulltableid(), $tagclientsystem, $keys, $vid, function (Tagclientsystem $tagclientsystem) {
      return $tagclientsystem->isenable == 'n';
    }, '单位应用系统禁用！', '单位应用系统并非禁用！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${$taggedtable . '_default'});
    if (validtable($keys, $taggedtable)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4
    // 102.11.tagById
    $gres_tagById = $this->validate_tagById($tagclientsystem->tagid, $keys);
    if ($gres_tagById && !$gres_tagById->issuccess()) {
      return $gres_tagById;
    }

    // 104.11.clientsystemById
    if (in_array(env('APP_NAME'), ['Xauth', 'Org'])) {
      $gres_clientsystemById = $this->validate_clientsystemById($tagclientsystem->clientsystemid, $keys);
      if ($gres_clientsystemById && !$gres_clientsystemById->issuccess()) {
        return $gres_clientsystemById;
      }
    }

    // 5
    return $this->respond_success(0, '单个单位应用系统验证成功！');
  }
}
