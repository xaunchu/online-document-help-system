<?php

namespace App\Http\Controllers\Traits\Artaudit;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Artaudit;
use GResponse;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Auth;

trait Trait_validate_artaudit
{
  use Trait_common;
  abstract protected function validate_userById(int $uid, Collection $keys): ?GResponse;
  static
    //根据记录验证器的编号设置
    $artaudits1_default = 'artaudits1_default',
    $artaudits1_ArticleidNull_isnt  = 'artaudits1_ArticleidNull_isnt',   // 40
    $artaudits1_ArticleidNull_is    = 'artaudits1_ArticleidNull_is',    // 41
    $artaudits1_StatusEditing_isnt = 'artaudits1_StatusEditing_isnt',      // 100  **
    $artaudits1_StatusEditing_is   = 'artaudits1_StatusEditing_is',        // 101  **
    $artaudits1_StatusApplied_isnt = 'artaudits1_StatusApplied_isnt', // 105  **
    $artaudits1_StatusApplied_is   = 'artaudits1_StatusApplied_is',   // 106  **
    $artaudits1_StatusRejected_isnt    = 'artaudits1_StatusRejected_isnt',    // 110  **
    $artaudits1_StatusRejected_is      = 'artaudits1_StatusRejected_is',      // 111  **
    $artaudits1_StatusReediting_isnt   = 'artaudits1_StatusReediting_isnt',       // 115  **
    $artaudits1_StatusReediting_is     = 'artaudits1_StatusReediting_is',         // 116  **
    $artaudits1_StatusConfirmed_isnt   = 'artaudits1_StatusConfirmed_isnt',       // 120  **
    $artaudits1_StatusConfirmed_is     = 'artaudits1_StatusConfirmed_is';         // 121  **
  protected function validate_artaudit(Artaudit $artaudit, Collection $keys): ?GResponse
  {
    // 1
    $vid = 1;
    if (!validtable($keys, 'artaudits' . $vid)) {
      return null;
    }

    // 2 ArticleidNull 40-41
    // 40:isnt
    $gres = valid_key(40, self::$artaudits1_ArticleidNull_isnt, Artaudit::fulltableid(), $artaudit, $keys, $vid, function (Artaudit $artaudit) {
      return $artaudit->articleid != null;
    }, '文章审核不为空！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    $ArticleidNull_isnt = $keys->contains(self::$artaudits1_ArticleidNull_isnt) && $gres->issuccess();
    // 41:is
    $gres = valid_key(41, self::$artaudits1_ArticleidNull_is, Artaudit::fulltableid(), $artaudit, $keys, $vid, function (Artaudit $artaudit) {
      return $artaudit->articleid == null;
    }, '文章审核为空！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.7 Status 100-119
    // 2.7.1 StatusEditing 100-101
    // 100:isnt
    $gres = valid_key(100, self::$artaudits1_StatusEditing_isnt, Artaudit::fulltableid(), $artaudit, $keys, $vid, function (Artaudit $artaudit) {
      return $artaudit->artaudit != 'editing';
    }, '文章审核不是编辑中！', '文章审核并非不是编辑中！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 101:is
    $gres = valid_key(101, self::$artaudits1_StatusEditing_is, Artaudit::fulltableid(), $artaudit, $keys, $vid, function (Artaudit $artaudit) {
      return $artaudit->artaudit == 'editing';
    }, '文章审核是编辑中！', '文章审核并非编辑中！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.7.2 StatusApplied 105-106
    // 105:isnt
    $gres = valid_key(105, self::$artaudits1_StatusApplied_isnt, Artaudit::fulltableid(), $artaudit, $keys, $vid, function (Artaudit $artaudit) {
      return $artaudit->artaudit != 'applied';
    }, '文章审核不是已申请！', '文章审核并非不是已申请！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 106:is
    $gres = valid_key(106, self::$artaudits1_StatusApplied_is, Artaudit::fulltableid(), $artaudit, $keys, $vid, function (Artaudit $artaudit) {
      return $artaudit->artaudit == 'applied';
    }, '文章审核是已申请！', '文章审核并非已申请！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.7.3 StatusRejected 110-111
    // 110:isnt
    $gres = valid_key(110, self::$artaudits1_StatusRejected_isnt, Artaudit::fulltableid(), $artaudit, $keys, $vid, function (Artaudit $artaudit) {
      return $artaudit->artaudit != 'rejected';
    }, '文章审核不是已拒绝！', '文章审核并非不是已拒绝！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 111:is
    $gres = valid_key(111, self::$artaudits1_StatusRejected_is, Artaudit::fulltableid(), $artaudit, $keys, $vid, function (Artaudit $artaudit) {
      return $artaudit->artaudit == 'rejected';
    }, '文章审核是已拒绝！', '文章审核并非已拒绝！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.7.4 StatusReediting 115-116
    // 115:isnt
    $gres = valid_key(115, self::$artaudits1_StatusReediting_isnt, Artaudit::fulltableid(), $artaudit, $keys, $vid, function (Artaudit $artaudit) {
      return $artaudit->artaudit != 'reediting';
    }, '文章审核不是再编辑！', '文章审核并非不是再编辑！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 116:is
    $gres = valid_key(116, self::$artaudits1_StatusReediting_is, Artaudit::fulltableid(), $artaudit, $keys, $vid, function (Artaudit $artaudit) {
      return $artaudit->artaudit == 'reediting';
    }, '文章审核是再编辑！', '文章审核并非再编辑！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.7.5 StatusConfirmed 120-121
    // 120:isnt
    $gres = valid_key(120, self::$artaudits1_StatusConfirmed_isnt, Artaudit::fulltableid(), $artaudit, $keys, $vid, function (Artaudit $artaudit) {
      return $artaudit->artaudit != 'confirmed';
    }, '文章审核不是已确认！', '文章审核并非不是已确认！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 121:is
    $gres = valid_key(121, self::$artaudits1_StatusConfirmed_is, Artaudit::fulltableid(), $artaudit, $keys, $vid, function (Artaudit $artaudit) {
      return $artaudit->artaudit == 'confirmed';
    }, '文章审核是已确认！', '文章审核并非已确认！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${'artaudits' . $vid . '_default'});
    if (validtable($keys, 'artaudits' . $vid)) {
      klog(__FILE__, __LINE__, '存在未完成的文章审核验证！');
    }

    // 4
    // 902.11.articlesById
    if ($ArticleidNull_isnt) {
      $gres_articlesById = $this->validate_articlesById($artaudit->id, $keys);
      if ($gres_articlesById && !$gres_articlesById->issuccess()) {
        return $gres_articlesById;
      }
    }

    // 5
    return $this->respond_success(0, '单个文章审核验证成功！');
  }
}
