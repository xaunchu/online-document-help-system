<?php

namespace App\Http\Controllers\Traits\Category;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Category;
use GResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Collection;

trait Trait_validate_categoryById
{
  use Trait_common;
  abstract protected function validate_category(Category $category, Collection $keys): ?GResponse;
  static
    $categories11_default = 'categories11_default',
    $categories11_nonexistent = 'categories11_nonexistent', // #010
    $categories11_existent    = 'categories11_existent';    // #011
  protected function validate_categoryById(int $categoryid, Collection $keys): ?Response
  {
    $vid = 11;
    $taggedtable = Category::table . $vid;
    // 1
    if (!validtable($keys, $taggedtable)) {
      return null;
    }

    // 2
    $category = Category::find($categoryid);
    // 10:nonexistent
    $gres = valid_key(10, self::$categories11_nonexistent, Category::fulltableid(), $category, $keys, $vid, function (Category $category) {
      return empty($category);
    }, '类别不存在！', '类别并非不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11:existent
    $gres = valid_key(11, self::$categories11_existent, Category::fulltableid(), $category, $keys, $vid, function (Category $category) {
      return !empty($category);
    }, '类别存在！', '类别并不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${$taggedtable . '_default'});
    if (validtable($keys, $taggedtable)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4
    if ($category) {
      $gres_category = $this->validate_category($category, $keys);
      if ($gres_category && !$gres_category->issuccess()) {
        return $gres_category;
      }
    }

    // 5
    return $this->respond_success(0, '根据类别编号获取单个类别验证成功');
  }
}
