<?php

namespace App\Http\Controllers\Traits\Keyword;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Keyword;
use GResponse;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Auth;

trait Trait_validate_keywords
{
  use Trait_common;
  static
    $keywords2_default = 'keywords2_default',

    $keywords2_Isenable_no       = 'keywords2_Isenable_no',       // 20
    $keywords2_Isenable_single   = 'keywords2_Isenable_single',   // 21
    $keywords2_Isenable_any      = 'keywords2_Isenable_any',      // 22
    $keywords2_Isenable_all      = 'keywords2_Isenable_all';     // 24

  protected function validate_keywords(Collection $keywords, Collection $keys): ?GResponse
  {
    // 1
    $vid = 2;
    if (!validtable($keys, 'keywords' . $vid)) {
      return null;
    }

    // 2 Isenable 20-24
    // 20:no
    $gres = valid_key(40, self::$keywords2_Isenable_no, Keyword::fulltableid(), $keywords, $keys, $vid, function (Collection $keywords) {
      return $keywords->every(function (Keyword $keyword) {
        return $keyword->groupid != null;
      });
    }, '没有关键字可用');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    $Isenable_no = $keys->contains(self::$keywords2_Isenable_no) && $gres->issuccess();
    // 21:single
    $gres = valid_key(41, self::$keywords2_Isenable_single, Keyword::fulltableid(), $keywords, $keys, $vid, function (Collection $keywords) {
      return $keywords->sum(function (Keyword $keyword) {
        return $keyword->groupid == null ? 1 : 0;
      }) == 1;
    }, '有一个关键字可用');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 22:any
    $gres = valid_key(42, self::$keywords2_Isenable_any, Keyword::fulltableid(), $keywords, $keys, $vid, function (Collection $keywords) {
      return $keywords->contains(function (Keyword $keyword) {
        return $keyword->groupid == null;
      });
    }, '存在关键字可用');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 24:all
    $gres = valid_key(44, self::$keywords2_Isenable_all, Keyword::fulltableid(), $keywords, $keys, $vid, function (Collection $keywords) {
      return $keywords->every(function (Keyword $keyword) {
        return $keyword->groupid == null;
      });
    }, '全部关键字可用');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${'keywords' . $vid . '_default'});
    if (validtable($keys, 'keywords' . $vid)) {
      klog(__FILE__, __LINE__, '存在未完成的关键字验证！');
    }

    // 4
    return $this->respond_success(0, '多个关键字验证成功！');
  }
}
