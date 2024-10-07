<?php

namespace App\Http\Controllers\Traits\Article;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Article;
use GResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Collection;

trait Trait_validate_artkwsByKeywordid
{
  use Trait_common;
  abstract protected function validate_articles(Collection $articles, Collection $keys): ?GResponse;
  static
    $artkws23_default = 'artkws23_default',
    $artkws23_no     = 'artkws23_no',     // #010
    $artkws23_single = 'artkws23_single', // #011
    $artkws23_any    = 'artkws23_any';    // #012
  protected function validate_artkwsByKeywordid(int $keywordid, Collection $keys): ?Response
  {
    // 1
    $vid = 23;
    $taggedtable = 'artkws' . $vid;
    if (!validtable($keys, $taggedtable)) {
      return null;
    }

    // 2
    $articles = Article::where('keywordid', $keywordid)->get();
    // 10:no
    $gres = valid_key(10, self::$artkws23_no, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->isEmpty();
    }, '关键词不存在！', '关键词并非不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11:single
    $gres = valid_key(11, self::$artkws23_single, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->count() == 1;
    }, '存在1条！', '并非存在1条！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 12:any
    $gres = valid_key(12, self::$artkws23_any, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->isNotEmpty();
    }, '存在！', '并不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${$taggedtable . '_default'});
    if (validtable($keys, $taggedtable)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4
    if ($articles->isNotEmpty()) {
      $gres_articles = $this->validate_articles($articles, $keys);
      if ($gres_articles && !$gres_articles->issuccess()) {
        return $gres_articles;
      }
    }

    // 5
    return $this->respond_success(0, '根据关键词编号验证多个文章成功！');
  }
}
