<?php

namespace App\Http\Controllers\Traits\Keyword;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Keyword;
use GResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Collection;

trait Trait_validate_keywordsByIds
{
  use Trait_common;
  abstract protected function validate_keywords(Collection $keywords, Collection $keys): ?GResponse;
  static
    $keywords21_default = 'keywords21_default',
    $keywords21_no     = 'keywords21_no',     // #010
    $keywords21_single = 'keywords21_single', // #011
    $keywords21_any    = 'keywords21_any',    // #012
    $keywords21_all    = 'keywords21_all';    // #014
  protected function validate_keywordsByIds(array $keywordids, Collection $keys): ?Response
  {
    // 1
    $vid = 21;
    $taggedtable = 'keywords' . $vid;
    if (!validtable($keys, $taggedtable)) {
      return null;
    }

    // 2
    $keywords = Keyword::find($keywordids);
    // 10:no
    $gres = valid_key(10, self::$keywords21_no, Keyword::fulltableid(), $keywords, $keys, $vid, function (Collection $keywords) {
      return $keywords->isEmpty();
    }, '关键词不存在！', '关键词并非不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11:single
    $gres = valid_key(11, self::$keywords21_single, Keyword::fulltableid(), $keywords, $keys, $vid, function (Collection $keywords) {
      return $keywords->count() == 1;
    }, '关键词存在1个！', '关键词并非存在1个！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 12:any
    $gres = valid_key(12, self::$keywords21_any, Keyword::fulltableid(), $keywords, $keys, $vid, function (Collection $keywords) {
      return $keywords->isNotEmpty();
    }, '关键词存在！', '关键词并不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 14:all
    $gres = valid_key(14, self::$keywords21_all, Keyword::fulltableid(), $keywords, $keys, $vid, function (Collection $keywords) use ($keywordids) {
      return $keywords->count() == count($keywordids);
    }, '关键词都存在！', '关键词并非都存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${$taggedtable . '_default'});
    if (validtable($keys, $taggedtable)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4
    if ($keywords->isNotEmpty()) {
      $gres_keywords = $this->validate_keywords($keywords, $keys);
      if ($gres_keywords && !$gres_keywords->issuccess()) {
        return $gres_keywords;
      }
    }

    // 5
    return $this->respond_success(0, '根据多个关键词编号验证多个关键词成功！');
  }
}
