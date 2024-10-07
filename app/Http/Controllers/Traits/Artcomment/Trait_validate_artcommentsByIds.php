<?php

namespace App\Http\Controllers\Traits\Artcomment;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Artcomment;
use GResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Collection;

trait Trait_validate_artcommentsByIds
{
  use Trait_common;
  abstract protected function validate_artcomments(Collection $artcomments, Collection $keys): ?GResponse;
  static
    $artcomments21_default = 'artcomments21_default',
    $artcomments21_no     = 'artcomments21_no',     // #010
    $artcomments21_single = 'artcomments21_single', // #011
    $artcomments21_any    = 'artcomments21_any',    // #012
    $artcomments21_all    = 'artcomments21_all';    // #014
  protected function validate_artcommentsByIds(array $artcommentids, Collection $keys): ?Response
  {
    // 1
    $vid = 21;
    $taggedtable = 'artcomments' . $vid;
    if (!validtable($keys, $taggedtable)) {
      return null;
    }

    // 2
    $artcomments = Artcomment::find($artcommentids);
    // 10:no
    $gres = valid_key(10, self::$artcomments21_no, Artcomment::fulltableid(), $artcomments, $keys, $vid, function (Collection $artcomments) {
      return $artcomments->isEmpty();
    }, '文章评论不存在！', '文章评论并非不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11:single
    $gres = valid_key(11, self::$artcomments21_single, Artcomment::fulltableid(), $artcomments, $keys, $vid, function (Collection $artcomments) {
      return $artcomments->count() == 1;
    }, '文章评论存在1个！', '文章评论并非存在1个！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 12:any
    $gres = valid_key(12, self::$artcomments21_any, Artcomment::fulltableid(), $artcomments, $keys, $vid, function (Collection $artcomments) {
      return $artcomments->isNotEmpty();
    }, '文章评论存在！', '文章评论并不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 14:all
    $gres = valid_key(14, self::$artcomments21_all, Artcomment::fulltableid(), $artcomments, $keys, $vid, function (Collection $artcomments) use ($artcommentids) {
      return $artcomments->count() == count($artcommentids);
    }, '文章评论都存在！', '文章评论并非都存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${$taggedtable . '_default'});
    if (validtable($keys, $taggedtable)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4
    if ($artcomments->isNotEmpty()) {
      $gres_artcomments = $this->validate_artcomments($artcomments, $keys);
      if ($gres_artcomments && !$gres_artcomments->issuccess()) {
        return $gres_artcomments;
      }
    }

    // 5
    return $this->respond_success(0, '根据多个文章评论编号验证多个文章评论成功！');
  }
}
