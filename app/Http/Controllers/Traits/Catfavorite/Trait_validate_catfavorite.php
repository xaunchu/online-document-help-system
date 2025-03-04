<?php

namespace App\Http\Controllers\Traits\Catfavorite;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Catfavorite;
use GResponse;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Auth;

trait Trait_validate_catfavorite
{
  use Trait_common;
  //外部引用，注意修改传入的变量名称                      ↓↓↓↓↓
  abstract protected function validate_categoriesById(int $id, Collection $keys): ?GResponse;
  static
    //根据记录验证器的编号设置
    $catfavorites1_default = 'catfavorites1_default',
    $catfavorites1_CategoryidNull_isnt  = 'catfavorites1_CategoryidNull_isnt',   // 40
    $catfavorites1_CategoryidNull_is    = 'catfavorites1_CategoryidNull_is';    // 41

  protected function validate_catfavorite(Catfavorite $catfavorite, Collection $keys): ?GResponse
  {
    // 1
    $vid = 1;
    if (!validtable($keys, 'catfavorites' . $vid)) {
      return null;
    }

    // 2 CategoryidNull 40-41
    // 40:isnt
    $gres = valid_key(40, self::$catfavorites1_CategoryidNull_isnt, Catfavorite::fulltableid(), $catfavorite, $keys, $vid, function (Catfavorite $catfavorite) {
      return $catfavorite->categoryid != null;
    }, '类别不为空！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    $CategoryidNull_isnt = $keys->contains(self::$catfavorites1_CategoryidNull_isnt) && $gres->issuccess();
    // 41:is
    $gres = valid_key(41, self::$catfavorites1_CategoryidNull_is, Catfavorite::fulltableid(), $catfavorite, $keys, $vid, function (Catfavorite $catfavorite) {
      return $catfavorite->categoryid == null;
    }, '类别为空！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${'catfavorites' . $vid . '_default'});
    if (validtable($keys, 'catfavorites' . $vid)) {
      klog(__FILE__, __LINE__, '存在未完成的类别收藏验证！');
    }

    // 4
    // 901.11.categoriesById
    if ($idNull_isnt) {
      $gres_categoriesById = $this->validate_categoriesById($category->id, $keys);
      if ($gres_categoriesById && !$gres_categoriesById->issuccess()) {
        return $gres_categoriesById;
      }
    }

    // 5
    return $this->respond_success(0, '单个类别收藏验证成功！');
  }
}
