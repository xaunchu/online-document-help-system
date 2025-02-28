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
    $keywords1_Isenable_isnt = 'keywords1_Isenable_isnt',   // 20
    $keywords1_Isenable_is   = 'keywords1_Isenable_is';    // 21

  protected function validate_keyword(Keyword $keyword, Collection $keys): ?GResponse
  {
    // 1
    $vid = 1;
    if (!validtable($keys, 'keywords' . $vid)) {
      return null;
    }

    // 2
    // Isenable 20-29
    // 20:isnt
    $gres = valid_key(20, self::$keywords1_Isenable_isnt, Keyword::fulltableid(), $keyword, $keys, $vid, function (Keyword $keyword) {
      return $keyword->isenable != 'able';
    }, '关键字不可用');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 21:is
    $gres = valid_key(21, self::$keywords1_Isenable_is, Keyword::fulltableid(), $keyword, $keys, $vid, function (Keyword $keyword) {
      return $keyword->isenable == 'able';
    }, '关键字可用');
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
