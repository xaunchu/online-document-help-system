<?php

namespace App\Http\Controllers\Traits\Category;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Category;
use GResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Collection;

trait Trait_validate_categoriesByAdminuid
{
  use Trait_common;
  abstract protected function validate_categories(Collection $categories, Collection $keys): ?GResponse;
  static
    $categories23_default = 'categories23_default',
    $categories23_no     = 'categories23_no',     // #010
    $categories23_single = 'categories23_single', // #011
    $categories23_any    = 'categories23_any';    // #012
  protected function validate_categoriesByAdminuid(int $adminuid, Collection $keys): ?Response
  {
    // 1
    $vid = 23;
    $taggedtable = 'categories' . $vid;
    if (!validtable($keys, $taggedtable)) {
      return null;
    }

    // 2
    $categories = Category::where('adminuid', $adminuid)->get();
    // 10:no
    $gres = valid_key(10, self::$categories23_no, Category::fulltableid(), $categories, $keys, $vid, function (Collection $categories) {
      return $categories->isEmpty();
    }, '类别不存在！', '类别并非不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11:single
    $gres = valid_key(11, self::$categories23_single, Category::fulltableid(), $categories, $keys, $vid, function (Collection $categories) {
      return $categories->count() == 1;
    }, '类别存在1个！', '类别并非存在1个！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 12:any
    $gres = valid_key(12, self::$categories23_any, Category::fulltableid(), $categories, $keys, $vid, function (Collection $categories) {
      return $categories->isNotEmpty();
    }, '类别存在！', '类别并不存在！');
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
    return $this->respond_success(0, '根据管理员编号验证多个类别成功！');
  }
}
