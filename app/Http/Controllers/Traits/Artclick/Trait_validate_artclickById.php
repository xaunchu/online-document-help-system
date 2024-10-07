<?php

namespace App\Http\Controllers\Traits\Artclick;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Artclick;
use GResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Collection;

trait Trait_validate_artclickById
{
  use Trait_common;
  abstract protected function validate_artclick(Artclick $artclick, Collection $keys): ?GResponse;
  static
    $artclicks11_default = 'artclicks11_default',
    $artclicks11_nonexistent = 'artclicks11_nonexistent', // #010
    $artclicks11_existent    = 'artclicks11_existent';    // #011
  protected function validate_artclickById(int $artclickid, Collection $keys): ?Response
  {
    $vid = 11;
    $taggedtable = Artclick::table . $vid;
    // 1
    if (!validtable($keys, $taggedtable)) {
      return null;
    }

    // 2
    $artclick = Artclick::find($artclickid);
    // 10:nonexistent
    $gres = valid_key(10, self::$artclicks11_nonexistent, Artclick::fulltableid(), $artclick, $keys, $vid, function (Artclick $artclick) {
      return empty($artclick);
    }, '文章点击不存在！', '文章点击并非不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11:existent
    $gres = valid_key(11, self::$artclicks11_existent, Artclick::fulltableid(), $artclick, $keys, $vid, function (Artclick $artclick) {
      return !empty($artclick);
    }, '文章点击存在！', '文章点击并不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${$taggedtable . '_default'});
    if (validtable($keys, $taggedtable)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4
    if ($artclick) {
      $gres_artclick = $this->validate_artclick($artclick, $keys);
      if ($gres_artclick && !$gres_artclick->issuccess()) {
        return $gres_artclick;
      }
    }

    // 5
    return $this->respond_success(0, '根据文章点击编号获取单个文章点击验证成功');
  }
}
