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

trait Trait_validate_grouproleById
{
  use Trait_common;
  abstract protected function validate_grouprole(Grouprole $grouprole, Collection $keys): ?GResponse;
  use Trait_validate_grouprole;
  static
    $grouproles11_default = 'grouproles11_default',
    $grouproles11_nonexistent = 'grouproles11_nonexistent', // #010
    $grouproles11_existent    = 'grouproles11_existent';    // #011
  protected function validate_grouproleById(int $grouproleid, Collection $keys): ?GResponse
  {
    $vid = 11;
    $taggedtable = Grouprole::table . $vid;
    // 1
    if (!validtable($keys, $taggedtable)) {
      return null;
    }

    // 2
    $grouprole = Grouprole::find($grouproleid);
    // 10:nonexistent
    $gres = valid_key(10, self::$grouproles11_nonexistent, Grouprole::fulltableid(), $grouprole, $keys, $vid, function (Grouprole $grouprole) {
      return empty($grouprole);
    }, '群体类型不存在！', '群体类型并非不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11:existent
    $gres = valid_key(11, self::$grouproles11_existent, Grouprole::fulltableid(), $grouprole, $keys, $vid, function (Grouprole $grouprole) {
      return !empty($grouprole);
    }, '群体类型存在！', '群体类型并不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${$taggedtable . '_default'});
    if (validtable($keys, $taggedtable)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4
    if ($grouprole) {
      $gres_grouprole = $this->validate_grouprole($grouprole, $keys);
      if ($gres_grouprole && !$gres_grouprole->issuccess()) {
        return $gres_grouprole;
      }
    }

    // 5
    return $this->respond_success(0, '根据群体类型编号获取单个群体类型验证成功');
  }
}
