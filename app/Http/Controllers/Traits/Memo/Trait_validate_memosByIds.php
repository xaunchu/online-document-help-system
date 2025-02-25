<?php

namespace App\Http\Controllers\Traits\Memo;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Memo;
use GResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Collection;

trait Trait_validate_memosByIds
{
  use Trait_common;
  abstract protected function validate_memos(Collection $memos, Collection $keys): ?GResponse;
  static
    $memos21_default = 'memos21_default',
    $memos21_no     = 'memos21_no',     // #010
    $memos21_single = 'memos21_single', // #011
    $memos21_any    = 'memos21_any',    // #012
    $memos21_all    = 'memos21_all';    // #014
  protected function validate_memosByIds(array $memoids, Collection $keys): ?Response
  {
    // 1
    $vid = 21;
    $taggedtable = 'memos' . $vid;
    if (!validtable($keys, $taggedtable)) {
      return null;
    }

    // 2
    $memos = Memo::find($memoids);
    // 10:no
    $gres = valid_key(10, self::$memos21_no, Memo::fulltableid(), $memos, $keys, $vid, function (Collection $memos) {
      return $memos->isEmpty();
    }, '便签不存在！', '便签并非不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11:single
    $gres = valid_key(11, self::$memos21_single, Memo::fulltableid(), $memos, $keys, $vid, function (Collection $memos) {
      return $memos->count() == 1;
    }, '便签存在1个！', '便签并非存在1个！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 12:any
    $gres = valid_key(12, self::$memos21_any, Memo::fulltableid(), $memos, $keys, $vid, function (Collection $memos) {
      return $memos->isNotEmpty();
    }, '便签存在！', '便签并不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 14:all
    $gres = valid_key(14, self::$memos21_all, Memo::fulltableid(), $memos, $keys, $vid, function (Collection $memos) use ($memoids) {
      return $memos->count() == count($memoids);
    }, '便签都存在！', '便签并非都存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${$taggedtable . '_default'});
    if (validtable($keys, $taggedtable)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4
    if ($memos->isNotEmpty()) {
      $gres_memos = $this->validate_memos($memos, $keys);
      if ($gres_memos && !$gres_memos->issuccess()) {
        return $gres_memos;
      }
    }

    // 5
    return $this->respond_success(0, '根据多个便签编号验证多个便签成功！');
  }
}
