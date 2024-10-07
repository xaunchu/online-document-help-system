<?php

namespace App\Http\Controllers\Traits\Artkw;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Artkw;
use GResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Collection;

trait Trait_validate_artkwById
{
  use Trait_common;
  abstract protected function validate_artkw(Artkw $artkw, Collection $keys): ?GResponse;
  static
    $artkws11_default = 'artkws11_default',
    $artkws11_nonexistent = 'artkws11_nonexistent', // #010
    $artkws11_existent    = 'artkws11_existent';    // #011
  protected function validate_artkwById(int $artkwid, Collection $keys): ?Response
  {
    $vid = 11;
    $taggedtable = Artkw::table . $vid;
    // 1
    if (!validtable($keys, $taggedtable)) {
      return null;
    }

    // 2
    $artkw = Artkw::find($artkwid);
    // 10:nonexistent
    $gres = valid_key(10, self::$artkws11_nonexistent, Artkw::fulltableid(), $artkw, $keys, $vid, function (Artkw $artkw) {
      return empty($artkw);
    }, '文章关键词不存在！', '文章关键词并非不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11:existent
    $gres = valid_key(10, self::$artkws11_existent, Artkw::fulltableid(), $artkw, $keys, $vid, function (Artkw $artkw) {
      return !empty($artkw);
    }, '文章关键词存在！', '文章关键词并不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${$taggedtable . '_default'});
    if (validtable($keys, $taggedtable)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4
    if ($artkw) {
      $gres_artkw = $this->validate_artkw($artkw, $keys);
      if ($gres_artkw && !$gres_artkw->issuccess()) {
        return $gres_artkw;
      }
    }

    // 5
    return $this->respond_success(0, '根据文章关键词编号获取单个文章关键词验证成功');
  }
}
