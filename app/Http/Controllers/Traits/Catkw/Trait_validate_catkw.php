<?php

namespace App\Http\Controllers\Traits\Catkw;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Catkw;
use GResponse;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Auth;

trait Trait_validate_catkw
{
  use Trait_common;
  //外部引用，注意修改传入的变量名称                      ↓↓↓↓↓
  abstract protected function validate_keywordById(int $keywordid, Collection $keys): ?GResponse;
  abstract protected function validate_categoriesById(int $id, Collection $keys): ?GResponse;

  static
    //根据记录验证器的编号设置
    $catkws1_default = 'catkws1_default',
    $categories1_CategoryidNull_isnt  = 'categories1_CategoryidNull_isnt',   // 40
    $categories1_CategoryidNull_is    = 'categories1_CategoryidNull_is',     // 41
    $keywords1_KeywordidNull_isnt    = 'keywords1_KeywordidNull_isnt',        //50
    $keywords1_KeywordidNull_is    = 'keywords1_KeywordidNull_is';            //51

  protected function validate_catkw(Catkw $catkw, Collection $keys): ?GResponse
  {
    // 1
    $vid = 1;
    if (!validtable($keys, 'catkws' . $vid)) {
      return null;
    }

    // 2.1 CategoryidNull 40-41
    // 40:isnt
    $gres = valid_key(40, self::$categories1_CategoryidNull_isnt, Category::fulltableid(), $category, $keys, $vid, function (Category $category) {
      return $category->categoryid != null;
    }, '类别不为空！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    $CategoryidNull_isnt = $keys->contains(self::$categories1_CategoryidNull_isnt) && $gres->issuccess();
    // 41:is
    $gres = valid_key(41, self::$categories1_CategoryidNull_is, Category::fulltableid(), $category, $keys, $vid, function (Category $category) {
      return $category->categoryid == null;
    }, '类别为空！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.2 KeywordidNull 50-51
    // 50:isnt
    $gres = valid_key(40, self::$keywords1_KeywordidNull_isnt, Keyword::fulltableid(), $category, $keys, $vid, function (Keyword $category) {
      return $keyword->keywordid != null;
    }, '关键字不为空！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    $KeywordidNull_isnt = $keys->contains(self::$keywords1_KeywordidNull_isnt) && $gres->issuccess();
    // 51:is
    $gres = valid_key(41, self::$keywords1_KeywordidNull_is, Keyword::fulltableid(), $keyword, $keys, $vid, function (Keyword $keyword) {
      return $keyword->keywordid == null;
    }, '关键字为空！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${'catkws' . $vid . '_default'});
    if (validtable($keys, 'catkws' . $vid)) {
      klog(__FILE__, __LINE__, '存在未完成的类别关键字表验证！');
    }

    // 4
    // 901.11.categoriesById
    if ($idNull_isnt) {
      $gres_categoriesById = $this->validate_categoriesById($category->id, $keys);
      if ($gres_categoriesById && !$gres_categoriesById->issuccess()) {
        return $gres_categoriesById;
      }
    }
    //903.11.keywordById
    if ($KeywordidNull_isnt) {
      $gres_keywordById = $this->validate_keywordById($keyword->keywordById, $keys);
      if ($gres_keywordById && !$gres_keywordById->issuccess()) {
        return $gres_keywordById;
      }
    }

    // 5
    return $this->respond_success(0, '单个类别关键字表验证成功！');
  }
}
