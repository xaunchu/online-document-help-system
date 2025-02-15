<?php

namespace App\Http\Controllers\Traits\Groupuser;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Groupuser;
use GResponse;
use Illuminate\Support\Collection;

trait Trait_validate_groupuserById
{
  use Trait_common;
  abstract protected function validate_groupuser(Groupuser $groupuser, Collection $keys): ?GResponse;
  static
    $groupusers11_default = 'groupusers11_default',
    $groupusers11_nonexistent = 'groupusers11_nonexistent', // #010
    $groupusers11_existent    = 'groupusers11_existent';    // #011
  protected function validate_groupuserById(int $groupuserid, Collection $keys): ?GResponse
  {
    $vid = 11;
    $taggedtable = Groupuser::table . $vid;
    // 1
    if (!validtable($keys, $taggedtable)) {
      return null;
    }

    // 2
    $groupuser = Groupuser::find($groupuserid);

    // 10.nonexistent
    $gres = valid_key(10, self::$groupusers11_nonexistent, Groupuser::fulltableid(), $groupuser, $keys, $vid, function (Groupuser $groupuser) {
      return empty($groupuser);
    }, '群体成员不存在！', '群体成员并非不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11.existent
    $gres = valid_key(11, self::$groupusers11_existent, Groupuser::fulltableid(), $groupuser, $keys, $vid, function (Groupuser $groupuser) {
      return !empty($groupuser);
    }, '群体成员存在！', '群体成员并不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${$taggedtable . '_default'});
    if (validtable($keys, $taggedtable)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4
    if ($groupuser) {
      $gres_groupuser = $this->validate_groupuser($groupuser, $keys);
      if ($gres_groupuser && !$gres_groupuser->issuccess()) {
        return $gres_groupuser;
      }
    }

    // 5
    return $this->respond_success(0, '根据群体成员编号获取单个群体成员验证成功');
  }
}
