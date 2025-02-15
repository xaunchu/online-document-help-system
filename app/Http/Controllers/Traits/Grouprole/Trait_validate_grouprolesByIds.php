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

trait Trait_validate_grouprolesByIds
{
  use Trait_common;
  abstract protected function validate_grouproles(Collection $grouproles, Collection $keys): ?GResponse;
  static
    $grouproles21_default = 'grouproles21_default',
    $grouproles21_no     = 'grouproles21_no',     // #010
    $grouproles21_single = 'grouproles21_single', // #011
    $grouproles21_any    = 'grouproles21_any',    // #012
    $grouproles21_all    = 'grouproles21_all';    // #014
  protected function validate_grouprolesByIds(array $grouproleids, Collection $keys): ?GResponse
  {
    $vid = 21;
    $taggedtable = Grouprole::table . $vid;
    // 1
    if (!validtable($keys, $taggedtable)) {
      return null;
    }

    // 2
    $grouproles = Grouprole::find($grouproleids);
    // 10:no
    $gres = valid_key(10, self::$grouproles21_no, Grouprole::fulltableid(), $grouproles, $keys, $vid, function (Collection $grouproles) {
      return $grouproles->isEmpty();
    }, '群体类型不存在！', '群体类型并非不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11:single
    $gres = valid_key(11, self::$grouproles21_single, Grouprole::fulltableid(), $grouproles, $keys, $vid, function (Collection $grouproles) {
      return $grouproles->count() == 1;
    }, '群体类型存在1个！', '群体类型并非存在1个！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 12:any
    $gres = valid_key(12, self::$grouproles21_any, Grouprole::fulltableid(), $grouproles, $keys, $vid, function (Collection $grouproles) {
      return $grouproles->isNotEmpty();
    }, '群体类型存在！', '群体类型并不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 14:all
    $gres = valid_key(14, self::$grouproles21_all, Grouprole::fulltableid(), $grouproles, $keys, $vid, function (Collection $grouproles) use ($grouproleids) {
      return $grouproles->count() == count($grouproleids);
    }, '群体类型都存在！', '群体类型并非都存在！');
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
    return $this->respond_success(0, '根据多个群体类型编号验证多个群体类型成功！');
  }
}
