<?php

namespace App\Http\Controllers\Traits\Article;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Artcomment;
use GResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Collection;

trait Trait_validate_artcommentsByArticleid
{
  use Trait_common;
  abstract protected function validate_artcomments(Collection $artcomments, Collection $keys): ?GResponse;
  static
    $artcomments23_default = 'artcomments23_default',
    $artcomments23_no     = 'artcomments23_no',     // #010
    $artcomments23_single = 'artcomments23_single', // #011
    $artcomments23_any    = 'artcomments23_any';    // #012
  protected function validate_artcommentsByArticleid(int $articleid, Collection $keys): ?Response
  {
    // 1
    $vid = 23;
    $taggedtable = 'artcomments' . $vid;
    if (!validtable($keys, $taggedtable)) {
      return null;
    }

    // 2
    $artcomments = Artcomment::where('articleid', $articleid)->get();
    // 10:no
    $gres = valid_key(10, self::$artcomments23_no, Artcomment::fulltableid(), $artcomments, $keys, $vid, function (Collection $artcomments) {
      return $artcomments->isEmpty();
    }, '评论不存在！', '评论并非不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11:single
    $gres = valid_key(11, self::$artcomments23_single, Artcomment::fulltableid(), $artcomments, $keys, $vid, function (Collection $artcomments) {
      return $artcomments->count() == 1;
    }, '存在1条评论！', '并非存在1条评论！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 12:any
    $gres = valid_key(12, self::$artcomments23_any, Artcomment::fulltableid(), $artcomments, $keys, $vid, function (Collection $artcomments) {
      return $artcomments->isNotEmpty();
    }, '存在评论！', '并不存在评论！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${$taggedtable . '_default'});
    if (validtable($keys, $taggedtable)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4
    if ($artcomments->isNotEmpty()) {
      $gres_artcomments = $this->validate_artcomments($artcomments, $keys);
      if ($gres_artcomments && !$gres_artcomments->issuccess()) {
        return $gres_artcomments;
      }
    }

    // 5
    return $this->respond_success(0, '根据文章编号验证多个评论成功！');
  }
}
