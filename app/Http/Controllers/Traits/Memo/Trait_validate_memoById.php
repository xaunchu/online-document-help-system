<?php

namespace App\Http\Controllers\Traits\Memo;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Memo;
use GResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Collection;

trait Trait_validate_memoById
{
  use Trait_common;
  abstract protected function validate_memo(Memo $memo, Collection $keys): ?GResponse;
  static
    $memos11_default = 'memos11_default',
    $memos11_nonexistent = 'memos11_nonexistent', // #010
    $memos11_existent    = 'memos11_existent';    // #011
  protected function validate_memoById(int $memoid, Collection $keys): ?Response
  {
    $vid = 11;
    $taggedtable = Memo::table . $vid;
    // 1
    if (!validtable($keys, $taggedtable)) {
      return null;
    }

    // 2
    $memo = Memo::find($memoid);
    // 10:nonexistent
    $gres = valid_key(10, self::$memos11_nonexistent, Memo::fulltableid(), $memo, $keys, $vid, function (Memo $memo) {
      return empty($memo);
    }, '便签不存在！', '便签并非不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11:existent
    $gres = valid_key(11, self::$memos11_existent, Memo::fulltableid(), $memo, $keys, $vid, function (Memo $memo) {
      return !empty($memo);
    }, '便签存在！', '便签并不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${$taggedtable . '_default'});
    if (validtable($keys, $taggedtable)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4
    if ($memo) {
      $gres_memo = $this->validate_memo($memo, $keys);
      if ($gres_memo && !$gres_memo->issuccess()) {
        return $gres_memo;
      }
    }

    // 5
    return $this->respond_success(0, '根据便签编号获取单个便签验证成功');
  }
}
