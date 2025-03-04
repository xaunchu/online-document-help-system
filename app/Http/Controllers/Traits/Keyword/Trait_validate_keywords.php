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

    $keywords2_IsenableY_no       = 'keywords2_IsenableY_no',       // 20
    $keywords2_IsenableY_single   = 'keywords2_IsenableY_single',   // 21
    $keywords2_IsenableY_any      = 'keywords2_IsenableY_any',      // 22
    $keywords2_IsenableY_all      = 'keywords2_IsenableY_all',     // 24

    $keywords2_IsenableN_no       = 'keywords2_IsenableN_no',       // 25
    $keywords2_IsenableN_single   = 'keywords2_IsenableN_single',   // 26
    $keywords2_IsenableN_any      = 'keywords2_IsenableN_any',      // 27
    $keywords2_IsenableN_all      = 'keywords2_IsenableN_all';     // 29

  protected function validate_keywords(Collection $keywords, Collection $keys): ?GResponse
  {
    // 1
    $vid = 2;
    if (!validtable($keys, 'keywords' . $vid)) {
      return null;
    }

    // 2.2 IsenableY/N 20-29
    // 2.1 IsenableY 20-24
    // 20:no
    $gres = valid_key(20, self::$keywords2_IsenableY_no, Keyword::fulltableid(), $keywords, $keys, $vid, function (Collection $keywords) {
      return $keywords->every(function (Keyword $keyword) {
        return $keyword->isenable != 'y';
      });
    }, '所有关键字都不是已启用！', '并非所有关键字都不是已启用！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 21:single
    $gres = valid_key(21, self::$keywords2_IsenableY_single, Keyword::fulltableid(), $keywords, $keys, $vid, function (Collection $keywords) {
      return $keywords->sum(function (Keyword $keyword) {
        return $keyword->isenable == 'y' ? 1 : 0;
      }) == 1;
    }, '有1个已启用的关键字！', '并非有1个已启用的关键字！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 22:any
    $gres = valid_key(22, self::$keywords2_IsenableY_any, Keyword::fulltableid(), $keywords, $keys, $vid, function (Collection $keywords) {
      return $keywords->contains(function (Keyword $keyword) {
        return $keyword->isenable == 'y';
      });
    }, '存在已启用的关键字！', '已启用的关键字并不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 24:all
    $gres = valid_key(24, self::$keywords2_IsenableY_all, Keyword::fulltableid(), $keywords, $keys, $vid, function (Collection $keywords) {
      return $keywords->every(function (Keyword $keyword) {
        return $keyword->isenable == 'y';
      });
    }, '所有关键字都已启用！', '并非所有关键字都已启用！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.2 IsenableN 25-29
    // 25:no
    $gres = valid_key(25, self::$keywords2_IsenableN_no, Keyword::fulltableid(), $keywords, $keys, $vid, function (Collection $keywords) {
      return $keywords->every(function (Keyword $keyword) {
        return $keyword->isenable != 'n';
      });
    }, '所有关键字都不是未启用！', '并非所有关键字都不是未启用！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 26:single
    $gres = valid_key(26, self::$keywords2_IsenableN_single, Keyword::fulltableid(), $keywords, $keys, $vid, function (Collection $keywords) {
      return $keywords->sum(function (Keyword $keyword) {
        return $keyword->isenable == 'n' ? 1 : 0;
      }) == 1;
    }, '有1个未启用的关键字！', '并非有1个未启用的关键字！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 27:any
    $gres = valid_key(27, self::$keywords2_IsenableN_any, Keyword::fulltableid(), $keywords, $keys, $vid, function (Collection $keywords) {
      return $keywords->contains(function (Keyword $keyword) {
        return $keyword->isenable == 'n';
      });
    }, '存在未启用的关键字！', '未启用的关键字并不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 29:all
    $gres = valid_key(29, self::$keywords2_IsenableN_all, Keyword::fulltableid(), $keywords, $keys, $vid, function (Collection $keywords) {
      return $keywords->every(function (Keyword $keyword) {
        return $keyword->isenable == 'n';
      });
    }, '所有关键字都未启用！', '并非所有关键字都未启用！');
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
