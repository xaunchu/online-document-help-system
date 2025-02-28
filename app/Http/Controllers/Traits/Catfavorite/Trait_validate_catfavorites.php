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

    $categories1_CategoryidNull_no  = 'categories1_CategoryidNull_no',   // #40
    $categories1_CategoryidNull_single    = 'categories1_CategoryidNull_single',     // #41
    $categories1_CategoryidNull_any  = 'categories1_CategoryidNull_any',    //#42
    $categories1_CategoryidNull_all  = 'categories1_CategoryidNull_all',    //#44

    $categories1_Categoryid_single  = 'categories1_Categoryid_single',    //#46
    $categories1_Categoryid_all  = 'categories1_Categoryid_all';          //#49

  protected function validate_catfavorite(Catfavorite $catfavorite, Collection $keys): ?GResponse
  {
    // 1
    $vid = 1;
    if (!validtable($keys, 'catfavorites' . $vid)) {
      return null;
    }

    // 2.1 CategoryidNull 40-44
    // 40:no
    $gres = valid_key(40, self::$categories2_idNull_no, Category::fulltableid(), $categories, $keys, $vid, function (Collection $categories) {
      return $categories->every(function (Category $category) {
        return $category->id != null;
      });
    }, '类别都非空！', '类别并非都非空！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    $idNull_no = $keys->contains(self::$categories2_idNull_no) && $gres->issuccess();
    // 41:single
    $gres = valid_key(41, self::$categories2_idNull_single, Category::fulltableid(), $categories, $keys, $vid, function (Collection $categories) {
      return $categories->sum(function (Category $category) {
        return $category->id == null ? 1 : 0;
      }) == 1;
    }, '类别是空的有1个！', '类别是空的并非有1个！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 42:any
    $gres = valid_key(42, self::$categories2_idNull_any, Category::fulltableid(), $categories, $keys, $vid, function (Collection $categories) {
      return $categories->contains(function (Category $category) {
        return $category->id == null;
      });
    }, '类别存在为空！', '类别并非存在为空！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 44:all
    $gres = valid_key(44, self::$categories2_idNull_all, Category::fulltableid(), $categories, $keys, $vid, function (Collection $categories) {
      return $categories->every(function (Category $category) {
        return $category->id == null;
      });
    }, '所有类别全部为空！', '并非所有类别全部为空！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.2 Categoryid 46-49
    // 46:single
    $gres = valid_key(46, self::$categories2_Id_single, Category::fulltableid(), $categories, $keys, $vid, function (Collection $categories) {
      return $categories->pluck('id')->unique()->count() == 1;
    }, '所有类别是同一个！', '所有类别并非是同一个！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    $IdSingle = $keys->contains(self::$categories2_Id_single) && $gres->issuccess();
    // 49:all
    $gres = valid_key(49, self::$categories2_Id_all, Category::fulltableid(), $categories, $keys, $vid, function (Collection $categories) {
      return $categories->pluck('id')->unique()->count() == $categories->count();
    }, '所有类别不同！', '所有类别并非不同！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${'catfavorites' . $vid . '_default'});
    if (validtable($keys, 'catfavorites' . $vid)) {
      klog(__FILE__, __LINE__, '存在未完成的多个类别收藏验证！');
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
    return $this->respond_success(0, '多个类别收藏验证成功！');
  }
}
