<?php

/**
 * 该文件由Xauth项目维护
 *
 * @version 20240827
 * @version 20240204
 * 管理员字段adminuuid改为adminuid
 * @version 20231219
 * @version 20231212
 */

namespace App\Http\Controllers\Traits\Tag;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Tag;
use GResponse;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Auth;

trait Trait_validate_tag
{
  use Trait_common;
  abstract protected function validate_tagclientsystemsByTagid(int $tagid, Collection $keys): ?GResponse;
  abstract protected function validate_taghelpersByTagid(int $tagid, Collection $keys): ?GResponse;
  static
    $tags1_default = 'tags1_default',
    $tags1_AdminuidMe_isnt = 'tags1_AdminuidMe_isnt',   // 10
    $tags1_AdminuidMe_is   = 'tags1_AdminuidMe_is',     // 11
    $tags1_IsenableY_isnt = 'tags1_IsenableY_isnt', // 20  **
    $tags1_IsenableY_is   = 'tags1_IsenableY_is',   // 21  **
    $tags1_IsenableN_isnt = 'tags1_IsenableN_isnt', // 25  **
    $tags1_IsenableN_is   = 'tags1_IsenableN_is',   // 26  **
    $tags1_ConfirmmodeNone_isnt   = 'tags1_ConfirmmodeNone_isnt',   // 100  **
    $tags1_ConfirmmodeNone_is     = 'tags1_ConfirmmodeNone_is',     // 101  **
    $tags1_ConfirmmodeManual_isnt = 'tags1_ConfirmmodeManual_isnt', // 105  **
    $tags1_ConfirmmodeManual_is   = 'tags1_ConfirmmodeManual_is',   // 106  **
    $tags1_ConfirmmodeEmail_isnt  = 'tags1_ConfirmmodeEmail_isnt',  // 110  **
    $tags1_ConfirmmodeEmail_is    = 'tags1_ConfirmmodeEmail_is',    // 111  **
    $tags1_ConfirmmodeSms_isnt    = 'tags1_ConfirmmodeSms_isnt',    // 115  **
    $tags1_ConfirmmodeSms_is      = 'tags1_ConfirmmodeSms_is';      // 116  **
  protected function validate_tag(Tag $tag, Collection $keys): ?GResponse
  {
    $vid = 1;
    $taggedtable = Tag::table . $vid;
    // 1
    if (!validtable($keys, $taggedtable)) {
      return null;
    }
    valid_keys(['Xauth'], $keys, [
      self::$tags1_IsenableY_isnt,
      self::$tags1_IsenableY_is,
      self::$tags1_IsenableN_isnt,
      self::$tags1_IsenableN_is,
      self::$tags1_ConfirmmodeNone_isnt,
      self::$tags1_ConfirmmodeNone_is,
      self::$tags1_ConfirmmodeManual_isnt,
      self::$tags1_ConfirmmodeManual_is,
      self::$tags1_ConfirmmodeEmail_isnt,
      self::$tags1_ConfirmmodeEmail_is,
      self::$tags1_ConfirmmodeSms_isnt,
      self::$tags1_ConfirmmodeSms_is,
    ]);

    // 2
    // 2.1 AdminuidMe 10-11
    // 10:isnt
    $gres = valid_key(10, self::$tags1_AdminuidMe_isnt, Tag::fulltableid(), $tag, $keys, $vid, function (Tag $tag) {
      return $tag->adminuid != Auth::id();
    }, '单位管理员不是您！', '单位管理员并非不是您！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11:is
    $gres = valid_key(11, self::$tags1_AdminuidMe_is, Tag::fulltableid(), $tag, $keys, $vid, function (Tag $tag) {
      return $tag->adminuid == Auth::id();
    }, '单位管理员不是您！', '单位管理员并非不是您！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.2 IsenableY/N 20-29
    // 2.2.1 IsenableY 20-21
    // 20:isnt
    $gres = valid_key(20, self::$tags1_IsenableY_isnt, Tag::fulltableid(), $tag, $keys, $vid, function (Tag $tag) {
      return $tag->isenable != 'y';
    }, '单位未启用！', '单位并非未启用！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 21:is
    $gres = valid_key(21, self::$tags1_IsenableY_is, Tag::fulltableid(), $tag, $keys, $vid, function (Tag $tag) {
      return $tag->isenable == 'y';
    }, '单位启用！', '单位并非启用！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.2.2 IsenableN 25-26
    // 25:isnt
    $gres = valid_key(25, self::$tags1_IsenableN_isnt, Tag::fulltableid(), $tag, $keys, $vid, function (Tag $tag) {
      return $tag->isenable != 'n';
    }, '单位未禁用！', '单位并非未禁用！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 26:is
    $gres = valid_key(26, self::$tags1_IsenableN_is, Tag::fulltableid(), $tag, $keys, $vid, function (Tag $tag) {
      return $tag->isenable == 'n';
    }, '单位禁用！', '单位并非禁用！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.3 Confirmmode 100-119
    // 2.3.1 ConfirmmodeNone 100-101
    // 100:isnt
    $gres = valid_key(100, self::$tags1_ConfirmmodeNone_isnt, Tag::fulltableid(), $tag, $keys, $vid, function (Tag $tag) {
      return $tag->confirmmode != 'none';
    }, '单位确认模式不是自动！', '单位确认模式并非不是自动！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 101:is
    $gres = valid_key(101, self::$tags1_ConfirmmodeNone_is, Tag::fulltableid(), $tag, $keys, $vid, function (Tag $tag) {
      return $tag->confirmmode == 'none';
    }, '单位确认模式是自动！', '单位确认模式并非自动！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.3.2 ConfirmmodeManual 105-106
    // 105:isnt
    $gres = valid_key(105, self::$tags1_ConfirmmodeManual_isnt, Tag::fulltableid(), $tag, $keys, $vid, function (Tag $tag) {
      return $tag->confirmmode != 'manual';
    }, '单位确认模式不是手动！', '单位确认模式并非不是手动！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 106:is
    $gres = valid_key(106, self::$tags1_ConfirmmodeManual_is, Tag::fulltableid(), $tag, $keys, $vid, function (Tag $tag) {
      return $tag->confirmmode == 'manual';
    }, '单位确认模式是手动！', '单位确认模式并非手动！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.3.3 ConfirmmodeEmail 110-111
    // 110:isnt
    $gres = valid_key(110, self::$tags1_ConfirmmodeEmail_isnt, Tag::fulltableid(), $tag, $keys, $vid, function (Tag $tag) {
      return $tag->confirmmode != 'email';
    }, '单位确认模式不是邮件！', '单位确认模式并非不是邮件！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 111:is
    $gres = valid_key(111, self::$tags1_ConfirmmodeEmail_is, Tag::fulltableid(), $tag, $keys, $vid, function (Tag $tag) {
      return $tag->confirmmode == 'email';
    }, '单位确认模式是邮件！', '单位确认模式并非邮件！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.3.4 ConfirmmodeSms 115-116
    // 115:isnt
    $gres = valid_key(115, self::$tags1_ConfirmmodeSms_isnt, Tag::fulltableid(), $tag, $keys, $vid, function (Tag $tag) {
      return $tag->confirmmode != 'sms';
    }, '单位确认模式不是短信！', '单位确认模式并非不是短信！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 116:is
    $gres = valid_key(116, self::$tags1_ConfirmmodeSms_is, Tag::fulltableid(), $tag, $keys, $vid, function (Tag $tag) {
      return $tag->confirmmode == 'sms';
    }, '单位确认模式是短信！', '单位确认模式并非短信！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${$taggedtable . '_default'});
    if (validtable($keys, $taggedtable)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4
    // 105.22.tagclientsystemsByTagid
    $gres_tagclientsystemsByTagid = $this->validate_tagclientsystemsByTagid($tag->id, $keys);
    if ($gres_tagclientsystemsByTagid && !$gres_tagclientsystemsByTagid->issuccess()) {
      return $gres_tagclientsystemsByTagid;
    }
    if (in_array(env('APP_NAME'), ['Xauth'])) {
      // 108.22.taghelpersByTagid
      $gres_taghelpersByTagid = $this->validate_taghelpersByTagid($tag->id, $keys);
      if ($gres_taghelpersByTagid && !$gres_taghelpersByTagid->issuccess()) {
        return $gres_taghelpersByTagid;
      }
    }

    // 5
    return $this->respond_success(0, '单个自然人验证成功！');
  }
}
