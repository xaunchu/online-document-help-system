<?php

/**
 * 该文件由Xauth项目维护
 *
 * @version 20240827
 * @version 20240205
 * 修改部分函数中限制类型Tag改为Collection
 * @version 20240204
 * 管理员字段adminuuid改为adminuid
 * @version 20240203
 * 补充了Isenable Y/N 的验证
 * @version 20231219
 * @version 20231212
 */

namespace App\Http\Controllers\Traits\Tag;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Tag;
use GResponse;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Auth;

trait Trait_validate_tags
{
  use Trait_common;
  static
    $tags2_default = 'tags2_default',
    $tags2_AdminuidMe_no     = 'tags2_AdminuidMe_no',       // #10
    $tags2_AdminuidMe_single = 'tags2_AdminuidMe_single',   // #11
    $tags2_AdminuidMe_any    = 'tags2_AdminuidMe_any',      // #12
    $tags2_AdminuidMe_all    = 'tags2_AdminuidMe_all',      // #14
    $tags2_IsenableY_no     = 'tags2_IsenableY_no',       // #20
    $tags2_IsenableY_single = 'tags2_IsenableY_single',   // #21
    $tags2_IsenableY_any    = 'tags2_IsenableY_any',      // #22
    $tags2_IsenableY_all    = 'tags2_IsenableY_all',      // #24
    $tags2_IsenableN_no     = 'tags2_IsenableN_no',       // #25
    $tags2_IsenableN_single = 'tags2_IsenableN_single',   // #26
    $tags2_IsenableN_any    = 'tags2_IsenableN_any',      // #27
    $tags2_IsenableN_all    = 'tags2_IsenableN_all';      // #29

  protected function validate_tags(Collection $tags, Collection $keys): ?GResponse
  {
    $vid = 2;
    $taggedtable = Tag::table . $vid;
    // 1
    if (!validtable($keys, $taggedtable)) {
      return null;
    }

    valid_keys(['Xauth'], $keys, [
      self::$tags2_AdminuidMe_no,
      self::$tags2_AdminuidMe_single,
      self::$tags2_AdminuidMe_any,
      self::$tags2_AdminuidMe_all,
      self::$tags2_IsenableY_no,
      self::$tags2_IsenableY_single,
      self::$tags2_IsenableY_any,
      self::$tags2_IsenableY_all,
      self::$tags2_IsenableN_no,
      self::$tags2_IsenableN_single,
      self::$tags2_IsenableN_any,
      self::$tags2_IsenableN_all,
    ], __FILE__, __LINE__);
    // 2
    // 2.1 AdminuidMe 10-14
    // 10:no
    $gres = valid_key(10, self::$tags2_AdminuidMe_no, Tag::fulltableid(), $tags, $keys, $vid, function (Collection $tags) {
      return $tags->every(function (Tag $tag) {
        return $tag->adminuid != Auth::id();
      });
    }, '所有单位管理员都不是您！', '并非所有单位管理员都不是您！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11:single
    $gres = valid_key(11, self::$tags2_AdminuidMe_single, Tag::fulltableid(), $tags, $keys, $vid, function (Collection $tags) {
      return $tags->sum(function (Tag $tag) {
        return $tag->adminuid == Auth::id() ? 1 : 0;
      }) == 1;
    }, '管理员是您的单位有1个！', '管理员是您的单位并非1个！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 12:any
    $gres = valid_key(12, self::$tags2_AdminuidMe_any, Tag::fulltableid(), $tags, $keys, $vid, function (Collection $tags) {
      return $tags->contains(function (Tag $tag) {
        return $tag->adminuid == Auth::id();
      });
    }, '管理员是您的单位存在！', '管理员是您的单位并不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 14:all
    $gres = valid_key(14, self::$tags2_AdminuidMe_all, Tag::fulltableid(), $tags, $keys, $vid, function (Collection $tags) {
      return $tags->every(function (Tag $tag) {
        return $tag->adminuid == Auth::id();
      });
    }, '所有单位管理员都是您！', '并非所有单位管理员都是您！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.2 IsenableY/N 20-29
    // 2.2.1 IsenableY 20-24
    // 20:no
    $gres = valid_key(20, self::$tags2_IsenableY_no, Tag::fulltableid(), $tags, $keys, $vid, function (Collection $tags) {
      return $tags->every(function (Tag $tag) {
        return $tag->isenable != 'y';
      });
    }, '所有单位都不是启用！', '并非所有单位都不是启用！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 21:single
    $gres = valid_key(21, self::$tags2_IsenableY_single, Tag::fulltableid(), $tags, $keys, $vid, function (Collection $tags) {
      return $tags->sum(function (Tag $tag) {
        return $tag->isenable == 'y' ? 1 : 0;
      }) == 1;
    }, '有1个启用的单位！', '并非有1个启用的单位！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 22:any
    $gres = valid_key(22, self::$tags2_IsenableY_any, Tag::fulltableid(), $tags, $keys, $vid, function (Collection $tags) {
      return $tags->contains(function (Tag $tag) {
        return $tag->isenable == 'y';
      });
    }, '存在启用的单位！', '启用的单位并不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 24:all
    $gres = valid_key(24, self::$tags2_IsenableY_all, Tag::fulltableid(), $tags, $keys, $vid, function (Collection $tags) {
      return $tags->every(function (Tag $tag) {
        return $tag->isenable == 'y';
      });
    }, '所有单位都启用！', '并非所有单位都启用！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.2.2 IsenableN 25-29
    // 25:no
    $gres = valid_key(25, self::$tags2_IsenableN_no, Tag::fulltableid(), $tags, $keys, $vid, function (Collection $tags) {
      return $tags->every(function (Tag $tag) {
        return $tag->isenable != 'n';
      });
    }, '所有单位都不是禁用！', '并非所有单位都不是禁用！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 26:single
    $gres = valid_key(26, self::$tags2_IsenableN_single, Tag::fulltableid(), $tags, $keys, $vid, function (Collection $tags) {
      return $tags->sum(function (Tag $tag) {
        return $tag->isenable == 'n' ? 1 : 0;
      }) == 1;
    }, '有1个禁用的单位！', '并非有1个禁用的单位！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 27:any
    $gres = valid_key(27, self::$tags2_IsenableN_any, Tag::fulltableid(), $tags, $keys, $vid, function (Collection $tags) {
      return $tags->contains(function (Tag $tag) {
        return $tag->isenable == 'n';
      });
    }, '存在禁用的单位！', '禁用的单位并不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 29:all
    $gres = valid_key(29, self::$tags2_IsenableN_all, Tag::fulltableid(), $tags, $keys, $vid, function (Collection $tags) {
      return $tags->every(function (Tag $tag) {
        return $tag->isenable == 'n';
      });
    }, '所有单位都禁用！', '并非所有单位都禁用！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${$taggedtable . '_default'});
    if (validtable($keys, $taggedtable)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4

    // 5
    return $this->respond_success(0, '单位验证成功！');
  }
}
