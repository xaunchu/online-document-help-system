<?php

namespace App\Http\Controllers\Traits\Artaudit;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Artaudit;
use GResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Collection;

trait Trait_validate_artauditById
{
  use Trait_common;
  abstract protected function validate_artaudit(Artaudit $artaudit, Collection $keys): ?GResponse;
  static
    $artaudits11_default = 'artaudits11_default',
    $artaudits11_nonexistent = 'artaudits11_nonexistent', // #010
    $artaudits11_existent    = 'artaudits11_existent';    // #011
  protected function validate_artauditById(int $artauditid, Collection $keys): ?Response
  {
    $vid = 11;
    $taggedtable = Artaudit::table . $vid;
    // 1
    if (!validtable($keys, $taggedtable)) {
      return null;
    }

    // 2
    $artaudit = Artaudit::find($artauditid);
    // 10:nonexistent
    $gres = valid_key(10, self::$artaudits11_nonexistent, Artaudit::fulltableid(), $artaudit, $keys, $vid, function (Artaudit $artaudit) {
      return empty($artaudit);
    }, '文章审核不存在！', '文章审核并非不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11:existent
    $gres = valid_key(11, self::$artaudits11_existent, Artaudit::fulltableid(), $artaudit, $keys, $vid, function (Artaudit $artaudit) {
      return !empty($artaudit);
    }, '文章审核存在！', '文章审核并不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${$taggedtable . '_default'});
    if (validtable($keys, $taggedtable)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4
    if ($artaudit) {
      $gres_artaudit = $this->validate_artaudit($artaudit, $keys);
      if ($gres_artaudit && !$gres_artaudit->issuccess()) {
        return $gres_artaudit;
      }
    }

    // 5
    return $this->respond_success(0, '根据文章审核编号获取单个文章审核验证成功');
  }
}
