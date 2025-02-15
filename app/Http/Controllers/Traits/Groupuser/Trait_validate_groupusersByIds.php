<?php

namespace App\Http\Controllers\Traits\Groupuser;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Groupuser;
use GResponse;
use Illuminate\Support\Collection;

trait Trait_validate_groupusersByIds
{
  use Trait_common;
  abstract
  protected function validate_groupusers(Collection $groupusers, Collection $keys): ?GResponse;
  static
    $groupusers21_default = 'groupusers21_default',
    $groupusers21_no     = 'groupusers21_no',     // #010
    $groupusers21_single = 'groupusers21_single', // #011
    $groupusers21_any    = 'groupusers21_any',    // #012
    $groupusers21_all    = 'groupusers21_all';    // #014
  protected function validate_groupusersByIds(array $groupuserids, Collection $keys): ?GResponse
  {
    $vid = 21;
    $taggedtable = Groupuser::table . $vid;
    // 1
    if (!validtable($keys, $taggedtable)) {
      return null;
    }

    // 2
    $groupusers = Groupuser::find($groupuserids);
    // 10.no
    $gres = valid_key(10, self::$groupusers21_no, Groupuser::fulltableid(), $groupusers, $keys, $vid, function (Collection $groupusers) {
      return $groupusers->isEmpty();
    }, '群体成员不存在！', '群体成员并非不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11.single
    $gres = valid_key(11, self::$groupusers21_single, Groupuser::fulltableid(), $groupusers, $keys, $vid, function (Collection $groupusers) {
      return $groupusers->count() == 1;
    }, '存在1个群体成员！', '并非存在1个群体成员！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 12.any
    $gres = valid_key(12, self::$groupusers21_any, Groupuser::fulltableid(), $groupusers, $keys, $vid, function (Collection $groupusers) {
      return $groupusers->isNotEmpty();
    }, '存在群体成员！', '并不存在群体成员！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 14.all
    $gres = valid_key(14, self::$groupusers21_all, Groupuser::fulltableid(), $groupusers, $keys, $vid, function (Collection $groupusers) use ($groupuserids) {
      return $groupusers->count() == count($groupuserids);
    }, '所有群体成员都存在！', '所有群体成员并非都存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${$taggedtable . '_default'});
    if (validtable($keys, $taggedtable)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4
    if ($groupusers->isNotEmpty()) {
      $gres_groupusers = $this->validate_groupusers($groupusers, $keys);
      if ($gres_groupusers && !$gres_groupusers->issuccess()) {
        return $gres_groupusers;
      }
    }

    // 5
    return $this->respond_success(0, '根据多个群体成员编号验证多个群体成员成功！');
  }
}
