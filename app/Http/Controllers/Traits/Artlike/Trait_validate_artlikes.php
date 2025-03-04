<?php

namespace App\Http\Controllers\Traits\Artlike;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Artlike;
use GResponse;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Auth;

trait Trait_validate_artlikes
{
  use Trait_common;
  //外部引用，注意修改传入的变量名称                      ↓↓↓↓↓
  abstract protected function validate_userById_(int $auditorid, Collection $keys): ?GResponse;
  abstract protected function validate_userById(int $adminuid, Collection $keys): ?GResponse;
  static
    //根据记录验证器的编号设置
    $artlikes1_default = 'artlikes1_default',
    $artlikes1_ArticleidNull_isnt  = 'artlikes1_ArticleidNull_isnt',   // 40
    $artlikes1_ArticleidNull_is    = 'artlikes1_ArticleidNull_is';    // 41

  protected function validate_artlike(Artlike $artlike, Collection $keys): ?GResponse
  {
    // 1
    $vid = 1;
    if (!validtable($keys, 'artlikes' . $vid)) {
      return null;
    }

    // 2.1 ArticleidNull 40-44
    // 40:no
    $gres = valid_key(40, self::$artlikes2_ArticleidNull_no, Artlike::fulltableid(), $artlikes, $keys, $vid, function (Collection $artlikes) {
      return $artlikes->every(function (Artlike $artlike) {
        return $artlike->id != null;
      });
    }, '文章点赞都非空！', '文章点赞并非都非空！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    $ArticleidNull_no = $keys->contains(self::$artlikes2_ArticleidNull_no) && $gres->issuccess();
    // 41:single
    $gres = valid_key(41, self::$artlikes2_ArticleidNull_single, artlike::fulltableid(), $artlikes, $keys, $vid, function (Collection $artlikes) {
      return $artlikes->sum(function (Artlike $artlike) {
        return $artlike->id == null ? 1 : 0;
      }) == 1;
    }, '文章点赞是空的有1个！', '文章点赞是空的并非有1个！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 42:any
    $gres = valid_key(42, self::$artlikes2_ArticleidNull_any, Artlike::fulltableid(), $artlikes, $keys, $vid, function (Collection $artlikes) {
      return $artlikes->contains(function (Artlike $artlike) {
        return $artlike->id == null;
      });
    }, '文章点赞存在为空！', '文章点赞并非存在为空！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 44:all
    $gres = valid_key(44, self::$artlikes2_ArticleidNull_all, Artlike::fulltableid(), $artlikes, $keys, $vid, function (Collection $artlikes) {
      return $artlikes->every(function (Artlike $artlike) {
        return $artlike->id == null;
      });
    }, '所有文章点赞全部为空！', '并非所有文章点赞全部为空！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.2 Articleid 46-49
    // 46:single
    $gres = valid_key(46, self::$artlikes2_Articleid_single, Artlike::fulltableid(), $artlikes, $keys, $vid, function (Collection $artlikes) {
      return $artlikes->pluck('id')->unique()->count() == 1;
    }, '所有文章点赞是同一个！', '所有文章点赞并非是同一个！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    $IdSingle = $keys->contains(self::$artlikes2_Articleid_single) && $gres->issuccess();
    // 49:all
    $gres = valid_key(49, self::$artlikes2_Articleid_all, Artlike::fulltableid(), $artlikes, $keys, $vid, function (Collection $artlikes) {
      return $artlikes->pluck('id')->unique()->count() == $artlikes->count();
    }, '所有文章点赞不同！', '所有文章点赞并非不同！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 3
    rmcolval($keys, self::${'artlikes' . $vid . '_default'});
    if (validtable($keys, 'artlikes' . $vid)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4

    // 902.11.articlesById
    if ($ArticleidNull_isnt) {
      $gres_articlesById = $this->validate_articlesById($artlike->id, $keys);
      if ($gres_articlesById && !$gres_articlesById->issuccess()) {
        return $gres_articlesById;
      }
    }

    // 5
    return $this->respond_success(0, '单个文章点赞验证成功！');
  }
}
