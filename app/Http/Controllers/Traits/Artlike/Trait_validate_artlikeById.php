<?php

namespace App\Http\Controllers\Traits\Artlike;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Artlike;
use GResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Collection;

trait Trait_validate_artlikeById
{
  use Trait_common;
  abstract protected function validate_artlike(Artlike $artlike, Collection $keys): ?GResponse;
  static
    $artlikes11_default = 'artlikes11_default',
    $artlikes11_nonexistent = 'artlikes11_nonexistent', // #010
    $artlikes11_existent    = 'artlikes11_existent';    // #011
  protected function validate_artlikeById(int $artlikeid, Collection $keys): ?Response
  {
    $vid = 11;
    $taggedtable = Artlike::table . $vid;
    // 1
    if (!validtable($keys, $taggedtable)) {
      return null;
    }

    // 2
    $artlike = Artlike::find($artlikeid);
    // 10:nonexistent
    $gres = valid_key(10, self::$artlikes11_nonexistent, Artlike::fulltableid(), $artlike, $keys, $vid, function (Artlike $artlike) {
      return empty($artlike);
    }, '文章点赞不存在！', '文章点赞并非不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11:existent
    $gres = valid_key(11, self::$artlikes11_existent, Artlike::fulltableid(), $artlike, $keys, $vid, function (Artlike $artlike) {
      return !empty($artlike);
    }, '文章点赞存在！', '文章点赞并不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${$taggedtable . '_default'});
    if (validtable($keys, $taggedtable)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4
    if ($artlike) {
      $gres_artlike = $this->validate_artlike($artlike, $keys);
      if ($gres_artlike && !$gres_artlike->issuccess()) {
        return $gres_artlike;
      }
    }

    // 5
    return $this->respond_success(0, '根据文章点赞编号获取单个文章点赞验证成功');
  }
}
