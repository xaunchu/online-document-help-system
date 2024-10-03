<?php

namespace App\Http\Controllers\Traits\Artfavorite;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Artfavorite;
use GResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Collection;

trait Trait_validate_artfavoritesByArticleid
{
  use Trait_common;
  abstract protected function validate_artfavorites(Collection $artfavorites, Collection $keys): ?GResponse;
  static
    $artfavorites23_default = 'artfavorites23_default',
    $artfavorites23_no     = 'artfavorites23_no',     // #010
    $artfavorites23_single = 'artfavorites23_single', // #011
    $artfavorites23_any    = 'artfavorites23_any';    // #012
  protected function validate_artfavoritesByArticleid(int $articleid, Collection $keys): ?Response
  {
    // 1
    $vid = 23;
    $taggedtable = 'artfavorites' . $vid;
    if (!validtable($keys, $taggedtable)) {
      return null;
    }

    // 2
    $artfavorites = Artfavorite::where('articleid', $articleid)->get();
    // 10:no
    $gres = valid_key(10, self::$artfavorites23_no, Artfavorite::fulltableid(), $artfavorites, $keys, $vid, function (Collection $artfavorites) {
      return $artfavorites->isEmpty();
    }, '文章收藏不存在！', '文章收藏并非不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11:single
    $gres = valid_key(11, self::$artfavorites23_single, Artfavorite::fulltableid(), $artfavorites, $keys, $vid, function (Collection $artfavorites) {
      return $artfavorites->count() == 1;
    }, '文章收藏存在1个！', '文章收藏并非存在1个！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 12:any
    $gres = valid_key(12, self::$artfavorites23_any, Artfavorite::fulltableid(), $artfavorites, $keys, $vid, function (Collection $artfavorites) {
      return $artfavorites->isNotEmpty();
    }, '文章收藏存在！', '文章收藏并不存在！');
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
    return $this->respond_success(0, '根据父文章收藏编号验证多个文章收藏成功！');
  }
}
