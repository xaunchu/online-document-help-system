<?php

namespace App\Http\Controllers\Traits\Artfavorite;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Artfavorite;
use GResponse;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Auth;

trait Trait_validate_artfavorites
{
  use Trait_common;
  //外部引用，注意修改传入的变量名称                      ↓↓↓↓↓
  abstract protected function validate_userById_(int $auditorid, Collection $keys): ?GResponse;
  abstract protected function validate_userById(int $adminuid, Collection $keys): ?GResponse;
  static
    //根据记录验证器的编号设置
    $artfavorites1_default = 'artfavorites1_default',
    $artfavorites1_ArticleidNull_isnt  = 'artfavorites1_ArticleidNull_isnt',   // 40
    $artfavorites1_ArticleidNull_is    = 'artfavorites1_ArticleidNull_is';    // 41

  protected function validate_artfavorite(Artfavorite $artfavorite, Collection $keys): ?GResponse
  {
    // 1
    $vid = 1;
    if (!validtable($keys, 'artfavorites' . $vid)) {
      return null;
    }

    // 2.1 ArticleidNull 40-44
    // 40:no
    $gres = valid_key(40, self::$artfavorites2_ArticleidNull_no, Artfavorite::fulltableid(), $artfavorites, $keys, $vid, function (Collection $artfavorites) {
      return $artfavorites->every(function (Artfavorite $artfavorite) {
        return $artfavorite->id != null;
      });
    }, '文章收藏都非空！', '文章收藏并非都非空！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    $ArticleidNull_no = $keys->contains(self::$artfavorites2_ArticleidNull_no) && $gres->issuccess();
    // 41:single
    $gres = valid_key(41, self::$artfavorites2_ArticleidNull_single, artfavorite::fulltableid(), $artfavorites, $keys, $vid, function (Collection $artfavorites) {
      return $artfavorites->sum(function (Artfavorite $artfavorite) {
        return $artfavorite->id == null ? 1 : 0;
      }) == 1;
    }, '文章收藏是空的有1个！', '文章收藏是空的并非有1个！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 42:any
    $gres = valid_key(42, self::$artfavorites2_ArticleidNull_any, Artfavorite::fulltableid(), $artfavorites, $keys, $vid, function (Collection $artfavorites) {
      return $artfavorites->contains(function (Artfavorite $artfavorite) {
        return $artfavorite->id == null;
      });
    }, '文章收藏存在为空！', '文章收藏并非存在为空！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 44:all
    $gres = valid_key(44, self::$artfavorites2_ArticleidNull_all, Artfavorite::fulltableid(), $artfavorites, $keys, $vid, function (Collection $artfavorites) {
      return $artfavorites->every(function (Artfavorite $artfavorite) {
        return $artfavorite->id == null;
      });
    }, '所有文章收藏全部为空！', '并非所有文章收藏全部为空！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.2 Articleid 46-49
    // 46:single
    $gres = valid_key(46, self::$artfavorites2_Articleid_single, Artfavorite::fulltableid(), $artfavorites, $keys, $vid, function (Collection $artfavorites) {
      return $artfavorites->pluck('id')->unique()->count() == 1;
    }, '所有文章收藏是同一个！', '所有文章收藏并非是同一个！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    $IdSingle = $keys->contains(self::$artfavorites2_Articleid_single) && $gres->issuccess();
    // 49:all
    $gres = valid_key(49, self::$artfavorites2_Articleid_all, Artfavorite::fulltableid(), $artfavorites, $keys, $vid, function (Collection $artfavorites) {
      return $artfavorites->pluck('id')->unique()->count() == $artfavorites->count();
    }, '所有文章收藏不同！', '所有文章收藏并非不同！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 3
    rmcolval($keys, self::${'artfavorites' . $vid . '_default'});
    if (validtable($keys, 'artfavorites' . $vid)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4

    // 902.11.articlesById
    if ($ArticleidNull_isnt) {
      $gres_articlesById = $this->validate_articlesById($artfavorite->id, $keys);
      if ($gres_articlesById && !$gres_articlesById->issuccess()) {
        return $gres_articlesById;
      }
    }

    // 5
    return $this->respond_success(0, '单个文章收藏验证成功！');
  }
}
