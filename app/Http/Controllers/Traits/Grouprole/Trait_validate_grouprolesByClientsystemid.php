<?php

/**
 * 该文件由Xauth项目维护
 *
 * @version 20240827
 * @version 20240713
 */

namespace App\Http\Controllers\Traits\Grouprole;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Grouprole;
use GResponse;
use Illuminate\Support\Collection;

trait Trait_validate_grouprolesByClientsystemid
{
  use Trait_common;
  abstract protected function validate_grouproles(Collection $grouproles, Collection $keys): ?GResponse;
  static
    $grouproles22_default = 'grouproles22_default',
    $grouproles22_no     = 'grouproles22_no',     // #010
    $grouproles22_single = 'grouproles22_single', // #011
    $grouproles22_any    = 'grouproles22_any';    // #012
  protected function validate_grouprolesByClientsystemid(int $clientsystemid, Collection $keys): ?GResponse
  {
    $vid = 22;
    $taggedtable = Grouprole::table . $vid;
    // 1
    if (!validtable($keys, $taggedtable)) {
      return null;
    }

    // 2
    $grouproles = Grouprole::where('clientsystemid', $clientsystemid)->get();
    // 10:no
    $gres = valid_key(10, self::$grouproles22_no, Grouprole::fulltableid(), $grouproles, $keys, $vid, function (Collection $grouproles) {
      return $grouproles->isEmpty();
    }, '群体类型不存在！', '群体类型并非不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11:single
    $gres = valid_key(11, self::$grouproles22_single, Grouprole::fulltableid(), $grouproles, $keys, $vid, function (Collection $grouproles) {
      return $grouproles->count() == 1;
    }, '群体类型存在1个！', '群体类型并非存在1个！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 12:any
    $gres = valid_key(12, self::$grouproles22_any, Grouprole::fulltableid(), $grouproles, $keys, $vid, function (Collection $grouproles) {
      return $grouproles->isNotEmpty();
    }, '群体类型存在！', '群体类型并不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${$taggedtable . '_default'});
    if (validtable($keys, $taggedtable)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4
    if ($grouproles->isNotEmpty()) {
      $gres_grouproles = $this->validate_grouproles($grouproles, $keys);
      if ($gres_grouproles && !$gres_grouproles->issuccess()) {
        return $gres_grouproles;
      }
    }

    // 5
    return $this->respond_success(0, '根据应用系统编号验证多个群体类型成功！');
  }
}
