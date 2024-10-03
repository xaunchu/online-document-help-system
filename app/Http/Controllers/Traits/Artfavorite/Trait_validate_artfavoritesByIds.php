<?php

namespace App\Http\Controllers\Traits\Artfavorite;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Artfavorite;
use GResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Collection;

trait Trait_validate_artfavoritesByIds
{
  use Trait_common;
  abstract protected function validate_artfavorites(Collection $artfavorites, Collection $keys): ?GResponse;
  static
    $artfavorites21_default = 'artfavorites21_default',
    $artfavorites21_no     = 'artfavorites21_no',     // #010
    $artfavorites21_single = 'artfavorites21_single', // #011
    $artfavorites21_any    = 'artfavorites21_any',    // #012
    $artfavorites21_all    = 'artfavorites21_all';    // #014
  protected function validate_artfavoritesByIds(array $artfavoriteids, Collection $keys): ?Response
  {
    // 1
    $vid = 21;
    $taggedtable = 'artfavorites' . $vid;
    if (!validtable($keys, $taggedtable)) {
      return null;
    }

    // 2
    $artfavorites = Artfavorite::find($artfavoriteids);
    // 10:no
    $gres = valid_key(10, self::$artfavorites21_no, Artfavorite::fulltableid(), $artfavorites, $keys, $vid, function (Collection $artfavorites) {
      return $artfavorites->isEmpty();
    }, '文章收藏不存在！', '文章收藏并非不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11:single
    $gres = valid_key(11, self::$artfavorites21_single, Artfavorite::fulltableid(), $artfavorites, $keys, $vid, function (Collection $artfavorites) {
      return $artfavorites->count() == 1;
    }, '文章收藏存在1个！', '文章收藏并非存在1个！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 12:any
    $gres = valid_key(12, self::$artfavorites21_any, Artfavorite::fulltableid(), $artfavorites, $keys, $vid, function (Collection $artfavorites) {
      return $artfavorites->isNotEmpty();
    }, '文章收藏存在！', '文章收藏并不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 14:all
    $gres = valid_key(14, self::$artfavorites21_all, Artfavorite::fulltableid(), $artfavorites, $keys, $vid, function (Collection $artfavorites) use ($artfavoriteids) {
      return $artfavorites->count() == count($artfavoriteids);
    }, '文章收藏都存在！', '文章收藏并非都存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${$taggedtable . '_default'});
    if (validtable($keys, $taggedtable)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4
    if ($artfavorites->isNotEmpty()) {
      $gres_artfavorites = $this->validate_artfavorites($artfavorites, $keys);
      if ($gres_artfavorites && !$gres_artfavorites->issuccess()) {
        return $gres_artfavorites;
      }
    }

    // 5
    return $this->respond_success(0, '根据多个文章收藏编号验证多个文章收藏成功！');
  }
}
