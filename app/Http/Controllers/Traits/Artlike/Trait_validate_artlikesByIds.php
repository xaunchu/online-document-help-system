<?php

namespace App\Http\Controllers\Traits\Artlike;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Artlike;
use GResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Collection;

trait Trait_validate_artlikesByIds
{
  use Trait_common;
  abstract protected function validate_artlikes(Collection $artlikes, Collection $keys): ?GResponse;
  static
    $artlikes21_default = 'artlikes21_default',
    $artlikes21_no     = 'artlikes21_no',     // #010
    $artlikes21_single = 'artlikes21_single', // #011
    $artlikes21_any    = 'artlikes21_any',    // #012
    $artlikes21_all    = 'artlikes21_all';    // #014
  protected function validate_artlikesByIds(array $artlikeids, Collection $keys): ?Response
  {
    // 1
    $vid = 21;
    $taggedtable = 'artlikes' . $vid;
    if (!validtable($keys, $taggedtable)) {
      return null;
    }

    // 2
    $artlikes = Artlike::find($artlikeids);
    // 10:no
    $gres = valid_key(10, self::$artlikes21_no, Artlike::fulltableid(), $artlikes, $keys, $vid, function (Collection $artlikes) {
      return $artlikes->isEmpty();
    }, '文章点赞不存在！', '文章点赞并非不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11:single
    $gres = valid_key(11, self::$artlikes21_single, Artlike::fulltableid(), $artlikes, $keys, $vid, function (Collection $artlikes) {
      return $artlikes->count() == 1;
    }, '文章点赞存在1个！', '文章点赞并非存在1个！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 12:any
    $gres = valid_key(12, self::$artlikes21_any, Artlike::fulltableid(), $artlikes, $keys, $vid, function (Collection $artlikes) {
      return $artlikes->isNotEmpty();
    }, '文章点赞存在！', '文章点赞并不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 14:all
    $gres = valid_key(14, self::$artlikes21_all, Artlike::fulltableid(), $artlikes, $keys, $vid, function (Collection $artlikes) use ($artlikeids) {
      return $artlikes->count() == count($artlikeids);
    }, '文章点赞都存在！', '文章点赞并非都存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${$taggedtable . '_default'});
    if (validtable($keys, $taggedtable)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4
    if ($artlikes->isNotEmpty()) {
      $gres_artlikes = $this->validate_artlikes($artlikes, $keys);
      if ($gres_artlikes && !$gres_artlikes->issuccess()) {
        return $gres_artlikes;
      }
    }

    // 5
    return $this->respond_success(0, '根据多个文章点赞编号验证多个文章点赞成功！');
  }
}
