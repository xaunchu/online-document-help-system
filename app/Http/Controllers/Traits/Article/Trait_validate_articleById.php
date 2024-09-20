<?php

namespace App\Http\Controllers\Traits\Article;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Article;
use GResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Collection;

trait Trait_validate_articleById
{
  use Trait_common;
  abstract protected function validate_article(Article $article, Collection $keys): ?GResponse;
  static
    $articles11_default = 'articles11_default',
    $articles11_nonexistent = 'articles11_nonexistent', // #010
    $articles11_existent    = 'articles11_existent';    // #011
  protected function validate_articleById(int $articleid, Collection $keys): ?Response
  {
    $vid = 11;
    $taggedtable = Article::table . $vid;
    // 1
    if (!validtable($keys, $taggedtable)) {
      return null;
    }

    // 2
    $article = Article::find($articleid);
    // 10:nonexistent
    $gres = valid_key(10, self::$articles11_nonexistent, Article::fulltableid(), $article, $keys, $vid, function (Article $article) {
      return empty($article);
    }, '文章不存在！', '文章并非不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11:existent
    $gres = valid_key(11, self::$articles11_existent, Article::fulltableid(), $article, $keys, $vid, function (Article $article) {
      return !empty($article);
    }, '文章存在！', '文章并不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${$taggedtable . '_default'});
    if (validtable($keys, $taggedtable)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4
    if ($article) {
      $gres_article = $this->validate_article($article, $keys);
      if ($gres_article && !$gres_article->issuccess()) {
        return $gres_article;
      }
    }

    // 5
    return $this->respond_success(0, '根据文章编号获取单个文章验证成功');
  }
}
