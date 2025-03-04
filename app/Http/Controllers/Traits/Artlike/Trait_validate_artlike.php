<?php

namespace App\Http\Controllers\Traits\Artlike;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Artlike;
use GResponse;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Auth;

trait Trait_validate_artlike
{
  use Trait_common;
  //外部引用，注意修改传入的变量名称                      ↓↓↓↓↓
  abstract protected function validate_articlesById(int $id, Collection $keys): ?GResponse;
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

    // 2 ArticleidNull 40-41
    // 40:isnt
    $gres = valid_key(40, self::$artlikes1_ArticleidNull_isnt, Artlike::fulltableid(), $artlike, $keys, $vid, function (Artlike $artlike) {
      return $artlike->articleid != null;
    }, '文章点赞不为空！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    $ArticleidNull_isnt = $keys->contains(self::$artlikes1_ArticleidNull_isnt) && $gres->issuccess();
    // 41:is
    $gres = valid_key(41, self::$artlikes1_ArticleidNull_is, Artlike::fulltableid(), $artlike, $keys, $vid, function (Artlike $artlike) {
      return $artlike->articleid == null;
    }, '文章点赞为空！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${'artlikes' . $vid . '_default'});
    if (validtable($keys, 'artlikes' . $vid)) {
      klog(__FILE__, __LINE__, '存在未完成的文章点赞验证！');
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
