<?php

namespace App\Http\Controllers\Traits\Keyword;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Keyword;
use GResponse;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Auth;

trait Trait_validate_keyword
{
  use Trait_common;
  static
    //根据记录验证器的编号设置
    $keywords1_default = 'keywords1_default',
    $keywords1_IsenableY_isnt = 'keywords1_IsenableY_isnt',   // 20
    $keywords1_IsenableY_is   = 'keywords1_IsenableY_is',    // 21
    $keywords1_IsenableN_isnt = 'keywords1_IsenableN_isnt',   // 25
    $keywords1_IsenableN_is   = 'keywords1_IsenableN_is';    // 26

  protected function validate_keyword(Keyword $keyword, Collection $keys): ?GResponse
  {
    // 1
    $vid = 1;
    if (!validtable($keys, 'keywords' . $vid)) {
      return null;
    }

    // 2 Isenable 20-29
    // 2.1 IsenableY 20-21
    // 20:isnt
    $gres = valid_key(20, self::$keywords1_IsenableY_isnt, Keyword::fulltableid(), $keyword, $keys, $vid, function (Keyword $keyword) {
      return $keyword->isenable != 'y';
    }, '关键字不是已启用！', '关键字并非不是已启用！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 21:is
    $gres = valid_key(21, self::$keywords1_IsenableY_is, Keyword::fulltableid(), $keyword, $keys, $vid, function (Keyword $keyword) {
      return $keyword->isenable == 'y';
    }, '关键字已启用！', '关键字并非已启用！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.2 IsenableN 25-26
    // 25:isnt
    $gres = valid_key(25, self::$keywords1_IsenableN_isnt, Keyword::fulltableid(), $keyword, $keys, $vid, function (Keyword $keyword) {
      return $keyword->isenable != 'n';
    }, '关键字不是未启用！', '关键字并非不是未启用！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 26:is
    $gres = valid_key(26, self::$keywords1_IsenableN_is, Keyword::fulltableid(), $keyword, $keys, $vid, function (Keyword $keyword) {
      return $keyword->isenable == 'n';
    }, '关键字未启用！', '关键字并非未启用！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${'keywords' . $vid . '_default'});
    if (validtable($keys, 'keywords' . $vid)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4
    return $this->respond_success(0, '单个关键字验证成功！');
  }
}
