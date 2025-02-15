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

trait Trait_validate_groupsByIds
{
  use Trait_common;
  abstract protected function validate_groups(Collection $groups, Collection $keys): GResponse;
  static
    $groups21_default = 'groups21_default',
    $groups21_no     = 'groups21_no',     // #010
    $groups21_single = 'groups21_single', // #011
    $groups21_any    = 'groups21_any',    // #012
    $groups21_all    = 'groups21_all';    // #014
  protected function validate_groupsByIds(array $groupids, Collection $keys): ?GResponse
  {
    $vid = 21;
    $taggedtable = Group::table . $vid;
    // 1
    if (!validtable($keys, $taggedtable)) {
      return null;
    }

    // 2
    $groups = Group::find($groupids);
    // 10:no
    $gres = valid_key(10, self::$groups21_no, Group::fulltableid(), $groups, $keys, $vid, function (Collection $groups) {
      return $groups->isEmpty();
    }, '群体不存在！', '群体并非不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11:single
    $gres = valid_key(11, self::$groups21_single, Group::fulltableid(), $groups, $keys, $vid, function (Collection $groups) {
      return $groups->count() == 1;
    }, '群体存在1个！', '群体并非存在1个！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 12:any
    $gres = valid_key(12, self::$groups21_any, Group::fulltableid(), $groups, $keys, $vid, function (Collection $groups) {
      return $groups->isNotEmpty();
    }, '群体存在！', '群体并不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 14:all
    $gres = valid_key(14, self::$groups21_all, Group::fulltableid(), $groups, $keys, $vid, function (Collection $groups) use ($groupids) {
      return $groups->count() == count($groupids);
    }, '群体都存在！', '群体并非都存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${$taggedtable . '_default'});
    if (validtable($keys, $taggedtable)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4
    if ($groups->isNotEmpty()) {
      $gres_groups = $this->validate_groups($groups, $keys);
      if ($gres_groups && !$gres_groups->issuccess()) {
        return $gres_groups;
      }
    }

    // 5
    return $this->respond_success(0, '根据多个群体编号验证多个群体成功！');
  }
}
