<?php

namespace App\Http\Controllers\Traits\Catkw;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Catkw;
use GResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Collection;

trait Trait_validate_catkwById
{
  use Trait_common;
  abstract protected function validate_catkw(Catkw $catkw, Collection $keys): ?GResponse;
  static
    $catkws11_default = 'catkws11_default',
    $catkws11_nonexistent = 'catkws11_nonexistent', // #010
    $catkws11_existent    = 'catkws11_existent';    // #011
  protected function validate_catkwById(int $catkwid, Collection $keys): ?Response
  {
    $vid = 11;
    $taggedtable = Catkw::table . $vid;
    // 1
    if (!validtable($keys, $taggedtable)) {
      return null;
    }

    // 2
    $catkw = Catkw::find($catkwid);
    // 10:nonexistent
    $gres = valid_key(10, self::$catkws11_nonexistent, Catkw::fulltableid(), $catkw, $keys, $vid, function (Catkw $catkw) {
      return empty($catkw);
    }, '类别关键字不存在！', '类别关键字并非不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11:existent
    $gres = valid_key(11, self::$catkws11_existent, Catkw::fulltableid(), $catkw, $keys, $vid, function (Catkw $catkw) {
      return !empty($catkw);
    }, '类别关键字存在！', '类别关键字并不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${$taggedtable . '_default'});
    if (validtable($keys, $taggedtable)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4
    if ($catkw) {
      $gres_catkw = $this->validate_catkw($catkw, $keys);
      if ($gres_catkw && !$gres_catkw->issuccess()) {
        return $gres_catkw;
      }
    }

    // 5
    return $this->respond_success(0, '根据类别关键字编号获取单个类别关键字验证成功');
  }
}
