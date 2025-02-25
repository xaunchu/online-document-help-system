<?php

namespace App\Http\Controllers\Traits\Catarticle;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Catarticle;
use GResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Collection;

trait Trait_validate_catarticlesByCategoryid
{
  use Trait_common;
  abstract protected function validate_catarticles(Collection $catarticles, Collection $keys): ?GResponse;
  static
    $catarticles22_default = 'catarticles22_default',
    $catarticles22_no     = 'catarticles22_no',     // #010
    $catarticles22_single = 'catarticles22_single', // #011
    $catarticles22_any    = 'catarticles22_any';    // #012
  protected function validate_catarticlesByCategoryid(int $categoryid, Collection $keys): ?Response
  {
    // 1
    $vid = 22;
    $taggedtable = 'catarticles' . $vid;
    if (!validtable($keys, $taggedtable)) {
      return null;
    }

    // 2
    $catarticles = Catarticle::where('categoryid', $categoryid)->get();
    // 10:no
    $gres = valid_key(10, self::$catarticles22_no, Catarticle::fulltableid(), $catarticles, $keys, $vid, function (Collection $catarticles) {
      return $catarticles->isEmpty();
    }, '文章类别不存在！', '文章类别并非不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11:single
    $gres = valid_key(11, self::$catarticles22_single, Catarticle::fulltableid(), $catarticles, $keys, $vid, function (Collection $catarticles) {
      return $catarticles->count() == 1;
    }, '文章类别存在1个！', '文章类别并非存在1个！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 12:any
    $gres = valid_key(12, self::$catarticles22_any, Catarticle::fulltableid(), $catarticles, $keys, $vid, function (Collection $catarticles) {
      return $catarticles->isNotEmpty();
    }, '文章类别存在！', '文章类别并不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${$taggedtable . '_default'});
    if (validtable($keys, $taggedtable)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4
    if ($catarticles->isNotEmpty()) {
      $gres_catarticles = $this->validate_catarticles($catarticles, $keys);
      if ($gres_catarticles && !$gres_catarticles->issuccess()) {
        return $gres_catarticles;
      }
    }

    // 5
    return $this->respond_success(0, '根据类别编号验证多个文章类别成功！');
  }
}
