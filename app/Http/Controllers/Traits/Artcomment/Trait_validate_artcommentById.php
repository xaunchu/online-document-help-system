<?php

namespace App\Http\Controllers\Traits\Artcomment;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Artcomment;
use GResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Collection;

trait Trait_validate_artcommentById
{
  use Trait_common;
  abstract protected function validate_artcomment(Artcomment $artcomment, Collection $keys): ?GResponse;
  static
    $artcomments11_default = 'artcomments11_default',
    $artcomments11_nonexistent = 'artcomments11_nonexistent', // #010
    $artcomments11_existent    = 'artcomments11_existent';    // #011
  protected function validate_artcommentById(int $artcommentid, Collection $keys): ?Response
  {
    $vid = 11;
    $taggedtable = Artcomment::table . $vid;
    // 1
    if (!validtable($keys, $taggedtable)) {
      return null;
    }

    // 2
    $artcomment = Artcomment::find($artcommentid);
    // 10:nonexistent
    $gres = valid_key(10, self::$artcomments11_nonexistent, Artcomment::fulltableid(), $artcomment, $keys, $vid, function (Artcomment $artcomment) {
      return empty($artcomment);
    }, '文章评论不存在！', '文章评论并非不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11:existent
    $gres = valid_key(11, self::$artcomments11_existent, Artcomment::fulltableid(), $artcomment, $keys, $vid, function (Artcomment $artcomment) {
      return !empty($artcomment);
    }, '文章评论存在！', '文章评论并不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${$taggedtable . '_default'});
    if (validtable($keys, $taggedtable)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4
    if ($artcomment) {
      $gres_artcomment = $this->validate_artcomment($artcomment, $keys);
      if ($gres_artcomment && !$gres_artcomment->issuccess()) {
        return $gres_artcomment;
      }
    }

    // 5
    return $this->respond_success(0, '根据文章评论编号获取单个文章评论验证成功');
  }
}
