<?php

namespace App\Http\Controllers\Traits\Catarticle;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Catarticle;
use GResponse;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Auth;

trait Trait_validate_catarticle
{
  use Trait_common;
  //外部引用，注意修改传入的变量名称                      ↓↓↓↓↓
  abstract protected function validate_keywordById(int $keywordid, Collection $keys): ?GResponse;
  abstract protected function validate_categoriesById(int $id, Collection $keys): ?GResponse;

  static
    //根据记录验证器的编号设置
    $catarticles1_default = 'catarticles1_default',
    $catarticles1_CategoryidNull_isnt  = 'catarticles1_CategoryidNull_isnt',   // 40
    $catarticles1_CategoryidNull_is    = 'catarticles1_CategoryidNull_is',     // 41
    $catarticles1_KeywordidNull_isnt    = 'catarticles1_KeywordidNull_isnt',        //50
    $catarticles1_KeywordidNull_is    = 'catarticles1_KeywordidNull_is';            //51

  protected function validate_catarticle(Catarticle $catarticle, Collection $keys): ?GResponse
  {
    // 1
    $vid = 1;
    if (!validtable($keys, 'catarticles' . $vid)) {
      return null;
    }

    // 2.1 CategoryidNull 40-41
    // 40:isnt
    $gres = valid_key(40, self::$catarticles1_CategoryidNull_isnt, Catarticle::fulltableid(), $catarticle, $keys, $vid, function (Catarticle $catarticle) {
      return $catarticle->categoryid != null;
    }, '文章类别不为空！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    $CategoryidNull_isnt = $keys->contains(self::$catarticles1_CategoryidNull_isnt) && $gres->issuccess();
    // 41:is
    $gres = valid_key(41, self::$catarticles1_CategoryidNull_is, Catarticle::fulltableid(), $catarticle, $keys, $vid, function (Catarticle $catarticle) {
      return $catarticle->categoryid == null;
    }, '文章类别为空！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${'catarticles' . $vid . '_default'});
    if (validtable($keys, 'catarticles' . $vid)) {
      klog(__FILE__, __LINE__, '存在未完成的文章类别表验证！');
    }

    // 4
    // 901.11.categoriesById
    if ($CategoryidNull_isnt) {
      $gres_categoriesById = $this->validate_categoriesById($catarticle->id, $keys);
      if ($gres_categoriesById && !$gres_categoriesById->issuccess()) {
        return $gres_categoriesById;
      }
    }

    // 5
    return $this->respond_success(0, '单个文章类别表验证成功！');
  }
}
