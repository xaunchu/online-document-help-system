<?php

/**
 * 该文件由Xauth项目维护
 *
 * @version 20240827
 * @version 20240712
 */

namespace App\Http\Controllers\Traits\Grouprole;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Grouprole;
use GResponse;
use Illuminate\Support\Collection;

trait Trait_validate_grouproles
{
  use Trait_common;
  abstract protected function validate_clientsystemById(int $clientsystemid, Collection $keys): ?GResponse;
  static
    $grouproles2_default = 'grouproles2_default',
    $grouproles2_Clientsystemid_single,
    $grouproles2_Clientsystemid_all;

  protected function validate_grouproles(Collection $grouproles, Collection $keys): ?GResponse
  {
    $vid = 2;
    $taggedtable = Grouprole::table . $vid;
    // 1
    if (!validtable($keys, $taggedtable)) {
      return null;
    }

    // 2
    // 2.1 Clientsystemid 30-34
    // 31:single
    $gres = valid_key(31, self::$grouproles2_Clientsystemid_single, Grouprole::fulltableid(), $grouproles, $keys, $vid, function (Collection $grouproles) {
      return $grouproles->pluck('clientsystemid')->unique()->count() == 1;
    }, '所有群体类型隶属同一应用系统！', '所有群体类型并非隶属同一应用系统！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    $ClientsystemidSingle = $keys->contains(self::$grouproles2_Clientsystemid_single) && $gres->issuccess();

    // 34:all
    $gres = valid_key(34, self::$grouproles2_Clientsystemid_all, Grouprole::fulltableid(), $grouproles, $keys, $vid, function (Collection $grouproles) {
      return $grouproles->pluck('clientsystemid')->unique()->count() == $grouproles->count();
    }, '所有群体类型隶属不同应用系统！', '所有群体类型并非隶属不同应用系统！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${$taggedtable . '_default'});
    if (validtable($keys, $taggedtable)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4
    if ($ClientsystemidSingle) {
      $gres_clientsystemById = $this->validate_clientsystemById($grouproles->first()->clientsystemid, $keys);
      if ($gres_clientsystemById && !$gres_clientsystemById->issuccess()) {
        return $gres_clientsystemById;
      }
    }
    // 5
    return $this->respond_success(0, '多个群体类型验证成功！');
  }
}
