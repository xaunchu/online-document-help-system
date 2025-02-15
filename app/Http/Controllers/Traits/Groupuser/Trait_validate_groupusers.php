<?php

namespace App\Http\Controllers\Traits\Groupuser;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Groupuser;
use GResponse;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Auth;

trait Trait_validate_groupusers
{
  use Trait_common;
  abstract protected function validate_groupById(int $groupid, Collection $keys): ?GResponse;
  static
    $groupusers2_default = 'groupusers2_default',
    // 1
    $groupusers2_UidMe_no     = 'groupusers2_UidMe_no',       // #10
    $groupusers2_UidMe_single = 'groupusers2_UidMe_single',   // #11
    $groupusers2_UidMe_any    = 'groupusers2_UidMe_any',      // #12
    $groupusers2_UidMe_all    = 'groupusers2_UidMe_all',      // #14
    // 2
    $groupusers2_IsenableY_no      = 'groupusers2_IsenableY_no',      // 20
    $groupusers2_IsenableY_single  = 'groupusers2_IsenableY_single',  // 21
    $groupusers2_IsenableY_any     = 'groupusers2_IsenableY_any',     // 22
    $groupusers2_IsenableY_all     = 'groupusers2_IsenableY_all',     // 24
    $groupusers2_IsenableN_no      = 'groupusers2_IsenableN_no',      // 25
    $groupusers2_IsenableN_single  = 'groupusers2_IsenableN_single',  // 26
    $groupusers2_IsenableN_any     = 'groupusers2_IsenableN_any',     // 27
    $groupusers2_IsenableN_all     = 'groupusers2_IsenableN_all',     // 29
    // 3
    $groupusers2_Groupid_single  = 'groupusers2_Groupid_single',    // 31
    $groupusers2_Groupid_all     = 'groupusers2_Groupid_all';       // 34

  protected function validate_groupusers(Collection $groupusers, Collection $keys): ?GResponse
  {
    $vid = 2;
    $taggedtable = Groupuser::table . $vid;
    // 1
    if (!validtable($keys, $taggedtable)) {
      return null;
    }
    valid_keys(['Org'], $keys, [
      self::$groupusers2_IsenableY_no,
      self::$groupusers2_IsenableY_single,
      self::$groupusers2_IsenableY_any,
      self::$groupusers2_IsenableY_all,
      self::$groupusers2_IsenableN_no,
      self::$groupusers2_IsenableN_single,
      self::$groupusers2_IsenableN_any,
      self::$groupusers2_IsenableN_all,
    ], __FILE__, __LINE__);

    // 2
    // 2.1 UidMe
    // 10.no
    $gres = valid_key(10, self::$groupusers2_UidMe_no, Groupuser::fulltableid(), $groupusers, $keys, $vid, function (Collection $groupusers) {
      return $groupusers->every(function (Groupuser $groupuser) {
        return $groupuser->uid != Auth::id();
      });
    }, '群体成员都不是我！', '群体成员并非都不是我！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11.single
    $gres = valid_key(11, self::$groupusers2_UidMe_single, Groupuser::fulltableid(), $groupusers, $keys, $vid, function (Collection $groupusers) {
      return $groupusers->sum(function (Groupuser $groupuser) {
        return $groupuser->uid == Auth::id() ? 1 : 0;
      }) == 1;
    }, '群体成员有1个是我！', '群体成员并非有1个是我！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 12.any
    $gres = valid_key(12, self::$groupusers2_UidMe_any, Groupuser::fulltableid(), $groupusers, $keys, $vid, function (Collection $groupusers) {
      return $groupusers->contains(function (Groupuser $groupuser) {
        return $groupuser->uid == Auth::id();
      });
    }, '群体成员中存在我！', '群体成员中并不存在我！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 14.all
    $gres = valid_key(14, self::$groupusers2_UidMe_all, Groupuser::fulltableid(), $groupusers, $keys, $vid, function (Collection $groupusers) {
      return $groupusers->every(function (Groupuser $groupuser) {
        return $groupuser->uid == Auth::id();
      });
    }, '所有群体成员都是我！', '所有群体成员并非都是我！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.2 Isenable 20-29
    // 2.2.1 IsenableY 20-24
    // 20.no
    $gres = valid_key(20, self::$groupusers2_IsenableY_no, Groupuser::fulltableid(), $groupusers, $keys, $vid, function (Collection $groupusers) {
      return $groupusers->every(function (Groupuser $groupuser) {
        return $groupuser->isenable != 'y';
      });
    }, '群体成员没有启用！', '群体成员并非没有启用的！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 21.single
    $gres = valid_key(21, self::$groupusers2_IsenableY_single, Groupuser::fulltableid(), $groupusers, $keys, $vid, function (Collection $groupusers) {
      return $groupusers->sum(function (Groupuser $groupuser) {
        return $groupuser->isenable == 'y' ? 1 : 0;
      }) == 1;
    }, '群体成员启用的有1个！', '群体成员启用的并非有1个！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 22.any
    $gres = valid_key(22, self::$groupusers2_IsenableY_any, Groupuser::fulltableid(), $groupusers, $keys, $vid, function (Collection $groupusers) {
      return $groupusers->contains(function (Groupuser $groupuser) {
        return $groupuser->isenable == 'y';
      });
    }, '群体成员存在启用的！', '群体成员并不存在启用的！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 24.all
    $gres = valid_key(24, self::$groupusers2_IsenableY_all, Groupuser::fulltableid(), $groupusers, $keys, $vid, function (Collection $groupusers) {
      return $groupusers->every(function (Groupuser $groupuser) {
        return $groupuser->isenable == 'y';
      });
    }, '群体成员都启用！', '群体成员并非都启用！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.2.2 IsenableN 25-29
    // 25.no
    $gres = valid_key(25, self::$groupusers2_IsenableN_no, Groupuser::fulltableid(), $groupusers, $keys, $vid, function (Collection $groupusers) {
      return $groupusers->every(function (Groupuser $groupuser) {
        return $groupuser->isenable != 'n';
      });
    }, '群体成员没有禁用的！', '群体成员并非没有禁用的！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 26.single
    $gres = valid_key(26, self::$groupusers2_IsenableN_single, Groupuser::fulltableid(), $groupusers, $keys, $vid, function (Collection $groupusers) {
      return $groupusers->sum(function (Groupuser $groupuser) {
        return $groupuser->isenable == 'n' ? 1 : 0;
      }) == 1;
    }, '群体成员禁用的有1个！', '群体成员禁用的并非有1个！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 27.any
    $gres = valid_key(27, self::$groupusers2_IsenableN_any, Groupuser::fulltableid(), $groupusers, $keys, $vid, function (Collection $groupusers) {
      return $groupusers->contains(function (Groupuser $groupuser) {
        return $groupuser->isenable == 'n';
      });
    }, '群体成员存在禁用的！', '群体成员并非存在禁用的！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 29.all
    $gres = valid_key(29, self::$groupusers2_IsenableN_all, Groupuser::fulltableid(), $groupusers, $keys, $vid, function (Collection $groupusers) {
      return $groupusers->every(function (Groupuser $groupuser) {
        return $groupuser->isenable == 'n';
      });
    }, '群体成员都禁用！', '群体成员并非都禁用！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.3 Groupid 31-34
    // 31.single
    $gres = valid_key(31, self::$groupusers2_Groupid_single, Groupuser::fulltableid(), $groupusers, $keys, $vid, function (Collection $groupusers) {
      return $groupusers->pluck('groupid')->unique()->count() == 1;
    }, '所有群体成员隶属于同一群体！', '所有群体成员并非隶属于同一群体！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    $Groupid_single = $keys->contains(self::$groupusers2_Groupid_single) && $gres->issuccess();
    // 34.all
    $gres = valid_key(34, self::$groupusers2_Groupid_all, Groupuser::fulltableid(), $groupusers, $keys, $vid, function (Collection $groupusers) {
      return $groupusers->pluck('groupid')->unique()->count() == $groupusers->count();
    }, '所有群体成员隶属于不同群体！', '所有群体成员并非隶属于不同群体！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${$taggedtable . '_default'});
    if (validtable($keys, $taggedtable)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4
    // 202.11.groupById
    if ($Groupid_single) {
      $gres_groupById = $this->validate_groupById($groupusers->first()->groupid, $keys);
      if ($gres_groupById && !$gres_groupById->issuccess()) {
        return $gres_groupById;
      }
    }

    // 5
    return $this->respond_success(0, '多个群体成员验证成功！');
  }
}
