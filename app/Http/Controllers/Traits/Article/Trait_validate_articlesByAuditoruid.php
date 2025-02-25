<?php

namespace App\Http\Controllers\Traits\Article;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Article;
use GResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Collection;

trait Trait_validate_articlesByAuditorid
{
  use Trait_common;
  abstract protected function validate_articles(Collection $articles, Collection $keys): ?GResponse;
  static
    $articles23_default = 'articles23_default',
    $articles23_no     = 'articles23_no',     // #010
    $articles23_single = 'articles23_single', // #011
    $articles23_any    = 'articles23_any';    // #012
  protected function validate_articlesByAuditorid(int $auditoruid, Collection $keys): ?Response
  {
    // 1
    $vid = 23;
    $taggedtable = 'articles' . $vid;
    if (!validtable($keys, $taggedtable)) {
      return null;
    }

    // 2
    $articles = Article::where('auditoruid', $auditoruid)->get();
    // 10:no
    $gres = valid_key(10, self::$articles23_no, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->isEmpty();
    }, '文章不存在！', '文章并非不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11:single
    $gres = valid_key(11, self::$articles23_single, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->count() == 1;
    }, '文章存在1个！', '文章并非存在1个！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 12:any
    $gres = valid_key(12, self::$articles23_any, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->isNotEmpty();
    }, '文章存在！', '文章并不存在！');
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
    return $this->respond_success(0, '根据父文章编号验证多个文章成功！');
  }
}
