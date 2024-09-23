<?php

namespace App\Http\Controllers\Traits\Keyword;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Keyword;
use GResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Collection;

trait Trait_validate_keywordById
{
  use Trait_common;
  abstract protected function validate_keyword(Keyword $keyword, Collection $keys): ?GResponse;
  static
    $keywords11_default = 'keywords11_default',
    $keywords11_nonexistent = 'keywords11_nonexistent', // #010
    $keywords11_existent    = 'keywords11_existent';    // #011
  protected function validate_keywordById(int $keywordid, Collection $keys): ?Response
  {
    $vid = 11;
    $taggedtable = Keyword::table . $vid;
    // 1
    if (!validtable($keys, $taggedtable)) {
      return null;
    }

    // 2
    $keyword = Keyword::find($keywordid);
    // 10:nonexistent
    $gres = valid_key(10, self::$keywords11_nonexistent, Keyword::fulltableid(), $keyword, $keys, $vid, function (Keyword $keyword) {
      return empty($keyword);
    }, '关键词不存在！', '关键词并非不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11:existent
    $gres = valid_key(11, self::$keywords11_existent, Keyword::fulltableid(), $keyword, $keys, $vid, function (Keyword $keyword) {
      return !empty($keyword);
    }, '关键词存在！', '关键词并不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${$taggedtable . '_default'});
    if (validtable($keys, $taggedtable)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4
    if ($keyword) {
      $gres_keyword = $this->validate_keyword($keyword, $keys);
      if ($gres_keyword && !$gres_keyword->issuccess()) {
        return $gres_keyword;
      }
    }

    // 5
    return $this->respond_success(0, '根据关键词编号获取单个关键词验证成功');
  }
}
