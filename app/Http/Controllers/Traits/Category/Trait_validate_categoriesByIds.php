<?php

namespace App\Http\Controllers\Traits\Category;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Category;
use GResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Collection;

trait Trait_validate_categoriesByIds
{
  use Trait_common;
  abstract protected function validate_categories(Collection $categories, Collection $keys): ?GResponse;
  static
    $categories21_default = 'categories21_default',
    $categories21_no     = 'categories21_no',     // #010
    $categories21_single = 'categories21_single', // #011
    $categories21_any    = 'categories21_any',    // #012
    $categories21_all    = 'categories21_all';    // #014
  protected function validate_categoriesByIds(array $categoryids, Collection $keys): ?Response
  {
    // 1
    $vid = 21;
    $taggedtable = 'categories' . $vid;
    if (!validtable($keys, $taggedtable)) {
      return null;
    }

    // 2
    $categories = Category::find($categoryids);
    // 10:no
    $gres = valid_key(10, self::$categories21_no, Category::fulltableid(), $categories, $keys, $vid, function (Collection $categories) {
      return $categories->isEmpty();
    }, '类别不存在！', '类别并非不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11:single
    $gres = valid_key(11, self::$categories21_single, Category::fulltableid(), $categories, $keys, $vid, function (Collection $categories) {
      return $categories->count() == 1;
    }, '类别存在1个！', '类别并非存在1个！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 12:any
    $gres = valid_key(12, self::$categories21_any, Category::fulltableid(), $categories, $keys, $vid, function (Collection $categories) {
      return $categories->isNotEmpty();
    }, '类别存在！', '类别并不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 14:all
    $gres = valid_key(14, self::$categories21_all, Category::fulltableid(), $categories, $keys, $vid, function (Collection $categories) use ($categoryids) {
      return $categories->count() == count($categoryids);
    }, '类别都存在！', '类别并非都存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${$taggedtable . '_default'});
    if (validtable($keys, $taggedtable)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4
    if ($categories->isNotEmpty()) {
      $gres_categories = $this->validate_categories($categories, $keys);
      if ($gres_categories && !$gres_categories->issuccess()) {
        return $gres_categories;
      }
    }

    // 5
    return $this->respond_success(0, '根据多个类别编号验证多个类别成功！');
  }
}
