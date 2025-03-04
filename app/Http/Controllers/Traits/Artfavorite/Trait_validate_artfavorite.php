<?php

namespace App\Http\Controllers\Traits\Artfavorite;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Artfavorite;
use GResponse;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Auth;

trait Trait_validate_artfavorite
{
  use Trait_common;
  //外部引用，注意修改传入的变量名称                      ↓↓↓↓↓
  abstract protected function validate_articlesById(int $id, Collection $keys): ?GResponse;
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

    // 2 ArticleidNull 40-41
    // 40:isnt
    $gres = valid_key(40, self::$artfavorites1_ArticleidNull_isnt, Artfavorite::fulltableid(), $artfavorite, $keys, $vid, function (Artfavorite $artfavorite) {
      return $artfavorite->articleid != null;
    }, '文章收藏不为空！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    $ArticleidNull_isnt = $keys->contains(self::$artfavorites1_ArticleidNull_isnt) && $gres->issuccess();
    // 41:is
    $gres = valid_key(41, self::$artfavorites1_ArticleidNull_is, Artfavorite::fulltableid(), $artfavorite, $keys, $vid, function (Artfavorite $artfavorite) {
      return $artfavorite->articleid == null;
    }, '文章收藏为空！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${'artfavorites' . $vid . '_default'});
    if (validtable($keys, 'artfavorites' . $vid)) {
      klog(__FILE__, __LINE__, '存在未完成的文章收藏验证！');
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
