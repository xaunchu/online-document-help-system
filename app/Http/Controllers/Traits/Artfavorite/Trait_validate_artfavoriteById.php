<?php

namespace App\Http\Controllers\Traits\Artfavorite;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Artfavorite;
use GResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Collection;

trait Trait_validate_artfavoriteById
{
  use Trait_common;
  abstract protected function validate_artfavorite(Artfavorite $artfavorite, Collection $keys): ?GResponse;
  static
    $artfavorites11_default = 'artfavorites11_default',
    $artfavorites11_nonexistent = 'artfavorites11_nonexistent', // #010
    $artfavorites11_existent    = 'artfavorites11_existent';    // #011
  protected function validate_artfavoriteById(int $artfavoriteid, Collection $keys): ?Response
  {
    $vid = 11;
    $taggedtable = Artfavorite::table . $vid;
    // 1
    if (!validtable($keys, $taggedtable)) {
      return null;
    }

    // 2
    $artfavorite = Artfavorite::find($artfavoriteid);
    // 10:nonexistent
    $gres = valid_key(10, self::$artfavorites11_nonexistent, Artfavorite::fulltableid(), $artfavorite, $keys, $vid, function (Artfavorite $artfavorite) {
      return empty($artfavorite);
    }, '文章收藏不存在！', '文章收藏并非不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11:existent
    $gres = valid_key(11, self::$artfavorites11_existent, Artfavorite::fulltableid(), $artfavorite, $keys, $vid, function (Artfavorite $artfavorite) {
      return !empty($artfavorite);
    }, '文章收藏存在！', '文章收藏并不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${$taggedtable . '_default'});
    if (validtable($keys, $taggedtable)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4
    if ($artfavorite) {
      $gres_artfavorite = $this->validate_artfavorite($artfavorite, $keys);
      if ($gres_artfavorite && !$gres_artfavorite->issuccess()) {
        return $gres_artfavorite;
      }
    }

    // 5
    return $this->respond_success(0, '根据文章收藏编号获取单个文章收藏验证成功');
  }
}
