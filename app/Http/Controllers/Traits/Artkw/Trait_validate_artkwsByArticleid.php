<?php

namespace App\Http\Controllers\Traits\Article;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Article;
use GResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Collection;

trait Trait_validate_artkwsByArticleid
{
  use Trait_common;
  abstract protected function validate_keywords(Collection $keywords, Collection $keys): ?GResponse;
  static
    $artkws22_default = 'artkws22_default',
    $artkws22_no     = 'artkws22_no',     // #010
    $artkws22_single = 'artkws22_single', // #011
    $artkws22_any    = 'artkws22_any';    // #012

  protected function validate_artkwsByArticleid(int $articleid, Collection $keys): ?Response
  {
    // 1
    $vid = 22;
    $taggedtable = 'artkws' . $vid;
    if (!validtable($keys, $taggedtable)) {
      return null;
    }

    // 2
    $keywords = Article::where('id', $articleid)->first()->keywords;
    // 10:no
    $gres = valid_key(10, self::$artkws22_no, Article::fulltableid(), $keywords, $keys, $vid, function (Collection $keywords) {
      return $keywords->isEmpty();
    }, '文章不存在！', '文章并非不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11:single
    $gres = valid_key(11, self::$artkws22_single, Article::fulltableid(), $keywords, $keys, $vid, function (Collection $keywords) {
      return $keywords->count() == 1;
    }, '存在1条！', '并非存在1条！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 12:any
    $gres = valid_key(12, self::$artkws22_any, Article::fulltableid(), $keywords, $keys, $vid, function (Collection $keywords) {
      return $keywords->isNotEmpty();
    }, '存在！', '并不存在！');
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
    return $this->respond_success(0, '根据文章编号验证多个关键词成功！');
  }
}
