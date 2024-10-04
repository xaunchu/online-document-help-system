<?php

namespace App\Http\Controllers\Traits\Artaudit;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Artaudit;
use GResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Collection;

trait Trait_validate_artauditsByArticleid
{
  use Trait_common;
  abstract protected function validate_artaudits(Collection $artaudits, Collection $keys): ?GResponse;
  static
    $artaudits23_default = 'artaudits23_default',
    $artaudits23_no     = 'artaudits23_no',     // #010
    $artaudits23_single = 'artaudits23_single', // #011
    $artaudits23_any    = 'artaudits23_any';    // #012
  protected function validate_artauditsByArticleid(int $articleid, Collection $keys): ?Response
  {
    // 1
    $vid = 23;
    $taggedtable = 'artaudits' . $vid;
    if (!validtable($keys, $taggedtable)) {
      return null;
    }

    // 2
    $artaudits = Artaudit::where('articleid', $articleid)->get();
    // 10:no
    $gres = valid_key(10, self::$artaudits23_no, Artaudit::fulltableid(), $artaudits, $keys, $vid, function (Collection $artaudits) {
      return $artaudits->isEmpty();
    }, '文章审核不存在！', '文章审核并非不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11:single
    $gres = valid_key(11, self::$artaudits23_single, Artaudit::fulltableid(), $artaudits, $keys, $vid, function (Collection $artaudits) {
      return $artaudits->count() == 1;
    }, '文章审核存在1个！', '文章审核并非存在1个！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 12:any
    $gres = valid_key(12, self::$artaudits23_any, Artaudit::fulltableid(), $artaudits, $keys, $vid, function (Collection $artaudits) {
      return $artaudits->isNotEmpty();
    }, '文章审核存在！', '文章审核并不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${$taggedtable . '_default'});
    if (validtable($keys, $taggedtable)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4
    if ($artaudits->isNotEmpty()) {
      $gres_artaudits = $this->validate_artaudits($artaudits, $keys);
      if ($gres_artaudits && !$gres_artaudits->issuccess()) {
        return $gres_artaudits;
      }
    }

    // 5
    return $this->respond_success(0, '根据父文章审核编号验证多个文章审核成功！');
  }
}
