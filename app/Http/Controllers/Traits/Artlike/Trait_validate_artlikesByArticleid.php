<?php

namespace App\Http\Controllers\Traits\Artlike;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Artlike;
use GResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Collection;

trait Trait_validate_artlikesByArticleid
{
  use Trait_common;
  abstract protected function validate_artlikes(Collection $artlikes, Collection $keys): ?GResponse;
  static
    $artlikes23_default = 'artlikes23_default',
    $artlikes23_no     = 'artlikes23_no',     // #010
    $artlikes23_single = 'artlikes23_single', // #011
    $artlikes23_any    = 'artlikes23_any';    // #012
  protected function validate_artlikesByArticleid(int $articleid, Collection $keys): ?Response
  {
    // 1
    $vid = 23;
    $taggedtable = 'artlikes' . $vid;
    if (!validtable($keys, $taggedtable)) {
      return null;
    }

    // 2
    $artlikes = Artlike::where('articleid', $articleid)->get();
    // 10:no
    $gres = valid_key(10, self::$artlikes23_no, Artlike::fulltableid(), $artlikes, $keys, $vid, function (Collection $artlikes) {
      return $artlikes->isEmpty();
    }, '文章点赞不存在！', '文章点赞并非不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11:single
    $gres = valid_key(11, self::$artlikes23_single, Artlike::fulltableid(), $artlikes, $keys, $vid, function (Collection $artlikes) {
      return $artlikes->count() == 1;
    }, '文章点赞存在1个！', '文章点赞并非存在1个！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 12:any
    $gres = valid_key(12, self::$artlikes23_any, Artlike::fulltableid(), $artlikes, $keys, $vid, function (Collection $artlikes) {
      return $artlikes->isNotEmpty();
    }, '文章点赞存在！', '文章点赞并不存在！');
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
    return $this->respond_success(0, '根据父文章点赞编号验证多个文章点赞成功！');
  }
}
