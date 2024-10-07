<?php

namespace App\Http\Controllers\Traits\Artkw;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Artkw;
use GResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Collection;

trait Trait_validate_artkwsByIds
{
  use Trait_common;
  abstract protected function validate_artkws(Collection $artkws, Collection $keys): ?GResponse;
  static
    $artkws21_default = 'artkws21_default',
    $artkws21_no     = 'artkws21_no',     // #010
    $artkws21_single = 'artkws21_single', // #011
    $artkws21_any    = 'artkws21_any',    // #012
    $artkws21_all    = 'artkws21_all';    // #014
  protected function validate_artkwsByIds(array $artkwids, Collection $keys): ?Response
  {
    // 1
    $vid = 21;
    $taggedtable = 'artkws' . $vid;
    if (!validtable($keys, $taggedtable)) {
      return null;
    }

    // 2
    $artkws = Artkw::find($artkwids);
    // 10:no
    $gres = valid_key(10, self::$artkws21_no, Artkw::fulltableid(), $artkws, $keys, $vid, function (Collection $artkws) {
      return $artkws->isEmpty();
    }, '文章关键词不存在！', '文章关键词并非不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11:single
    $gres = valid_key(11, self::$artkws21_single, Artkw::fulltableid(), $artkws, $keys, $vid, function (Collection $artkws) {
      return $artkws->count() == 1;
    }, '文章关键词存在1个！', '文章关键词并非存在1个！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 12:any
    $gres = valid_key(12, self::$artkws21_any, Artkw::fulltableid(), $artkws, $keys, $vid, function (Collection $artkws) {
      return $artkws->isNotEmpty();
    }, '文章关键词存在！', '文章关键词并不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 14:all
    $gres = valid_key(14, self::$artkws21_all, Artkw::fulltableid(), $artkws, $keys, $vid, function (Collection $artkws) use ($artkwids) {
      return $artkws->count() == count($artkwids);
    }, '文章关键词都存在！', '文章关键词并非都存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${$taggedtable . '_default'});
    if (validtable($keys, $taggedtable)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4
    if ($artkws->isNotEmpty()) {
      $gres_artkws = $this->validate_artkws($artkws, $keys);
      if ($gres_artkws && !$gres_artkws->issuccess()) {
        return $gres_artkws;
      }
    }

    // 5
    return $this->respond_success(0, '根据多个文章关键词编号验证多个文章关键词成功！');
  }
}
