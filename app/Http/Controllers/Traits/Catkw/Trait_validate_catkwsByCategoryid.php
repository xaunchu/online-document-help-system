<?php

namespace App\Http\Controllers\Traits\Catkw;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Catkw;
use GResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Collection;

trait Trait_validate_catkwsByCategoryid
{
  use Trait_common;
  abstract protected function validate_catkws(Collection $catkws, Collection $keys): ?GResponse;
  static
    $catkws22_default = 'catkws22_default',
    $catkws22_no     = 'catkws22_no',     // #010
    $catkws22_single = 'catkws22_single', // #011
    $catkws22_any    = 'catkws22_any';    // #012
  protected function validate_catkwsByCategoryid(int $categoryid, Collection $keys): ?Response
  {
    // 1
    $vid = 22;
    $taggedtable = 'catkws' . $vid;
    if (!validtable($keys, $taggedtable)) {
      return null;
    }

    // 2
    $catkws = Catkw::where('categoryid', $categoryid)->get();
    // 10:no
    $gres = valid_key(10, self::$catkws22_no, Catkw::fulltableid(), $catkws, $keys, $vid, function (Collection $catkws) {
      return $catkws->isEmpty();
    }, '类别关键字不存在！', '类别关键字并非不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11:single
    $gres = valid_key(11, self::$catkws22_single, Catkw::fulltableid(), $catkws, $keys, $vid, function (Collection $catkws) {
      return $catkws->count() == 1;
    }, '类别关键字存在1个！', '类别关键字并非存在1个！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 12:any
    $gres = valid_key(12, self::$catkws22_any, Catkw::fulltableid(), $catkws, $keys, $vid, function (Collection $catkws) {
      return $catkws->isNotEmpty();
    }, '类别关键字存在！', '类别关键字并不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${$taggedtable . '_default'});
    if (validtable($keys, $taggedtable)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4
    if ($catkws->isNotEmpty()) {
      $gres_catkws = $this->validate_catkws($catkws, $keys);
      if ($gres_catkws && !$gres_catkws->issuccess()) {
        return $gres_catkws;
      }
    }

    // 5
    return $this->respond_success(0, '根据类别编号验证多个类别关键字成功！');
  }
}
