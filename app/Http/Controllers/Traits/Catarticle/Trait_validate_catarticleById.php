<?php

namespace App\Http\Controllers\Traits\Catarticle;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Catarticle;
use GResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Collection;

trait Trait_validate_catarticleById
{
  use Trait_common;
  abstract protected function validate_catarticle(Catarticle $catarticle, Collection $keys): ?GResponse;
  static
    $catarticles11_default = 'catarticles11_default',
    $catarticles11_nonexistent = 'catarticles11_nonexistent', // #010
    $catarticles11_existent    = 'catarticles11_existent';    // #011
  protected function validate_catarticleById(int $catarticleid, Collection $keys): ?Response
  {
    $vid = 11;
    $taggedtable = Catarticle::table . $vid;
    // 1
    if (!validtable($keys, $taggedtable)) {
      return null;
    }

    // 2
    $catarticle = Catarticle::find($catarticleid);
    // 10:nonexistent
    $gres = valid_key(10, self::$catarticles11_nonexistent, Catarticle::fulltableid(), $catarticle, $keys, $vid, function (Catarticle $catarticle) {
      return empty($catarticle);
    }, '文章类别不存在！', '文章类别并非不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11:existent
    $gres = valid_key(11, self::$catarticles11_existent, Catarticle::fulltableid(), $catarticle, $keys, $vid, function (Catarticle $catarticle) {
      return !empty($catarticle);
    }, '文章类别存在！', '文章类别并不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${$taggedtable . '_default'});
    if (validtable($keys, $taggedtable)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4
    if ($catarticle) {
      $gres_catarticle = $this->validate_catarticle($catarticle, $keys);
      if ($gres_catarticle && !$gres_catarticle->issuccess()) {
        return $gres_catarticle;
      }
    }

    // 5
    return $this->respond_success(0, '根据文章类别编号获取单个文章类别验证成功');
  }
}
