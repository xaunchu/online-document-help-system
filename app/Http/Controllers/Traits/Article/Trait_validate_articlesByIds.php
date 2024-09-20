<?php

namespace App\Http\Controllers\Traits\Article;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Article;
use GResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Collection;

trait Trait_validate_articlesByIds
{
  use Trait_common;
  abstract protected function validate_articles(Collection $articles, Collection $keys): ?GResponse;
  static
    $articles21_default = 'articles21_default',
    $articles21_no     = 'articles21_no',     // #010
    $articles21_single = 'articles21_single', // #011
    $articles21_any    = 'articles21_any',    // #012
    $articles21_all    = 'articles21_all';    // #014
  protected function validate_articlesByIds(array $articleids, Collection $keys): ?Response
  {
    // 1
    $vid = 21;
    $taggedtable = 'articles' . $vid;
    if (!validtable($keys, $taggedtable)) {
      return null;
    }

    // 2
    $articles = Article::find($articleids);
    // 10:no
    $gres = valid_key(10, self::$articles21_no, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->isEmpty();
    }, '文章不存在！', '文章并非不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11:single
    $gres = valid_key(11, self::$articles21_single, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->count() == 1;
    }, '文章存在1个！', '文章并非存在1个！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 12:any
    $gres = valid_key(12, self::$articles21_any, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->isNotEmpty();
    }, '文章存在！', '文章并不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 14:all
    $gres = valid_key(14, self::$articles21_all, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) use ($articleids) {
      return $articles->count() == count($articleids);
    }, '文章都存在！', '文章并非都存在！');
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
    return $this->respond_success(0, '根据多个文章编号验证多个文章成功！');
  }
}
