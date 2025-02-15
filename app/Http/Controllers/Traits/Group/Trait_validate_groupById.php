<?php

/**
 * 该文件由Org项目维护
 *
 * @version 20240827
 * @version 20231216
 */

namespace App\Http\Controllers\Traits\Group;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Group;
use GResponse;
use Illuminate\Support\Collection;

trait Trait_validate_groupById
{
  use Trait_common;
  abstract protected function validate_group(Group $group, Collection $keys): ?GResponse;
  static
    $groups11_default = 'groups11_default',
    $groups11_nonexistent = 'groups11_nonexistent', // #010
    $groups11_existent    = 'groups11_existent';    // #011
  protected function validate_groupById(int $groupid, Collection $keys): ?GResponse
  {
    $vid = 11;
    $taggedtable = Group::table . $vid;
    // 1
    if (!validtable($keys, $taggedtable)) {
      return null;
    }

    // 2
    $group = Group::find($groupid);
    // 10:nonexistent
    $gres = valid_key(10, self::$groups11_nonexistent, Group::fulltableid(), $group, $keys, $vid, function (Group $group) {
      return empty($group);
    }, '群体不存在！', '群体并非不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11:existent
    $gres = valid_key(11, self::$groups11_existent, Group::fulltableid(), $group, $keys, $vid, function (Group $group) {
      return !empty($group);
    }, '群体存在！', '群体并不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${$taggedtable . '_default'});
    if (validtable($keys, $taggedtable)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }


    // 4
    if ($group) {
      $gres_group = $this->validate_group($group, $keys);
      if ($gres_group && !$gres_group->issuccess()) {
        return $gres_group;
      }
    }

    // 5
    return $this->respond_success(0, '根据群体编号获取单个群体验证成功');
  }
}
