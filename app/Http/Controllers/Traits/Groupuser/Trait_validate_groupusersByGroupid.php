<?php

namespace App\Http\Controllers\Traits\Groupuser;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Groupuser;
use GResponse;
use Illuminate\Support\Collection;

trait Trait_validate_groupusersByGroupid
{
  use Trait_common;
  abstract protected function validate_groupusers(Collection $groupusers, Collection $keys): ?GResponse;
  static
    $groupusers22_default = 'groupusers22_default',
    $groupusers22_no     = 'groupusers22_no',     // #010
    $groupusers22_single = 'groupusers22_single', // #011
    $groupusers22_any    = 'groupusers22_any';    // #012
  protected function validate_groupusersByGroupid(int $groupid, Collection $keys): ?GResponse
  {
    $vid = 22;
    $taggedtable = Groupuser::table . $vid;
    // 1
    if (!validtable($keys, $taggedtable)) {
      return null;
    }

    // 2
    $groupusers = Groupuser::where('groupid', $groupid)->get();
    // 10.no
    $gres = valid_key(10, self::$groupusers22_no, Groupuser::fulltableid(), $groupusers, $keys, $vid, function (Collection $groupusers) {
      return $groupusers->isEmpty();
    }, '群体成员记录不存在！', '群体成员记录并非不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11.single
    $gres = valid_key(11, self::$groupusers22_single, Groupuser::fulltableid(), $groupusers, $keys, $vid, function (Collection $groupusers) {
      return $groupusers->count() == 1;
    }, '群体成员记录有1条！', '群体成员记录并非有1条！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 12.any
    $gres = valid_key(12, self::$groupusers22_any, Groupuser::fulltableid(), $groupusers, $keys, $vid, function (Collection $groupusers) {
      return $groupusers->isNotEmpty();
    }, '存在群体成员记录！', '群体成员记录并不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${$taggedtable . '_default'});
    if (validtable($keys, $taggedtable)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4
    // 4.1 groupusers
    if ($groupusers->isNotEmpty()) {
      $gres_groupusers = $this->validate_groupusers($groupusers, $keys);
      if ($gres_groupusers && !$gres_groupusers->issuccess()) {
        return $gres_groupusers;
      }
    }

    // 5
    return $this->respond_success(0, '根据群体编号获取多个群体成员验证成功');
  }
}
