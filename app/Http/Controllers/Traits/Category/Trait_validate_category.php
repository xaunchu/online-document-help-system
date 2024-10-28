<?php

namespace App\Http\Controllers\Traits\Category;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Category;
use GResponse;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Auth;

trait Trait_validate_category
{
  use Trait_common;
  //外部引用，注意修改传入的变量名称                      ↓↓↓↓↓
  abstract protected function validate_groupById(int $groupid, Collection $keys): ?GResponse;
  abstract protected function validate_categoriesByFid(int $fid, Collection $keys): ?GResponse;
  abstract protected function validate_userById(int $adminuid, Collection $keys): ?GResponse;
  static
    //根据记录验证器的编号设置
    $categories1_default = 'categories1_default',
    $categories1_AdminuidMe_isnt = 'categories1_AdminuidMe_isnt',   // 10
    $categories1_AdminuidMe_is   = 'categories1_AdminuidMe_is',     // 11
    $categories1_IsenableY_isnt = 'categories1_IsenableY_isnt',   // 20
    $categories1_IsenableY_is   = 'categories1_IsenableY_is',     // 21
    $categories1_IsenableN_isnt = 'categories1_IsenableN_isnt',   // 25
    $categories1_IsenableN_is   = 'categories1_IsenableN_is',     // 26
    $categories1_FidNull_isnt = 'categories1_FidNull_isnt',   // 30
    $categories1_FidNull_is   = 'categories1_FidNull_is',     // 31
    $categories1_GroupidNull_isnt  = 'categories1_GroupidNull_isnt',   // 40
    $categories1_GroupidNull_is    = 'categories1_GroupidNull_is',     // 41
    $categories1_TypeOfficial_isnt = 'categories1_TypeOfficial_isnt',      // 100  **
    $categories1_TypeOfficial_is   = 'categories1_TypeOfficial_is',        // 101  **
    $categories1_TypeCategory_isnt = 'categories1_TypeCategory_isnt', // 105  **
    $categories1_TypeCategory_is   = 'categories1_TypeCategory_is',   // 106  **
    $categories1_TypeAlbum_isnt    = 'categories1_TypeAlbum_isnt',    // 110  **
    $categories1_TypeAlbum_is      = 'categories1_TypeAlbum_is',      // 111  **
    $categories1_TypeGuided_isnt   = 'categories1_TypeGuided_isnt',       // 115  **
    $categories1_TypeGuided_is     = 'categories1_TypeGuided_is';         // 116  **
  protected function validate_category(Category $category, Collection $keys): ?GResponse
  {
    // 1
    $vid = 1;
    if (!validtable($keys, 'categories' . $vid)) {
      return null;
    }

    // 2
    // 2.1 AdminuidMe 10-11
    // 10:isnt
    $gres = valid_key(10, self::$categories1_AdminuidMe_isnt, Category::fulltableid(), $category, $keys, $vid, function (Category $category) {
      return $category->adminuid != Auth::id();
    }, '类别管理员不是我！', '类别管理员并非不是我！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11:is
    $gres = valid_key(11, self::$categories1_AdminuidMe_is, Category::fulltableid(), $category, $keys, $vid, function (Category $category) {
      return $category->adminuid == Auth::id();
    }, '类别管理员是我！', '类别管理员并非是我！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.2 Isenable 20-29
    // 2.2.1 IsenableY 20-21
    // 20:isnt
    $gres = valid_key(20, self::$categories1_IsenableY_isnt, Category::fulltableid(), $category, $keys, $vid, function (Category $category) {
      return $category->isenable != 'y';
    }, '文章不是已启用！', '文章并非不是已启用！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 21:is
    $gres = valid_key(21, self::$categories1_IsenableY_is, Category::fulltableid(), $category, $keys, $vid, function (Category $category) {
      return $category->isenable == 'y';
    }, '文章已启用！', '文章并非已启用！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.2.2 IsenableN 25-26
    // 25:isnt
    $gres = valid_key(25, self::$categories1_IsenableN_isnt, Category::fulltableid(), $category, $keys, $vid, function (Category $category) {
      return $category->isenable != 'n';
    }, '文章不是未启用！', '文章并非不是未启用！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 26:is
    $gres = valid_key(26, self::$categories1_IsenableN_is, Category::fulltableid(), $category, $keys, $vid, function (Category $category) {
      return $category->isenable == 'n';
    }, '文章未启用！', '文章并非未启用！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.3 FidNull 30-31
    // 30:isnt
    $gres = valid_key(30, self::$categories1_FidNull_isnt, Category::fulltableid(), $category, $keys, $vid, function (Category $category) {
      return $category->lastgroupid != null;
    }, '父类别不为空！', '父类别并非不为空！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    $FidNull_isnt = $keys->contains(self::$categories1_FidNull_isnt) && $gres->issuccess();
    // 31:is
    $gres = valid_key(31, self::$categories1_FidNull_is, Category::fulltableid(), $category, $keys, $vid, function (Category $category) {
      return $category->lastgroupid == null;
    }, '父类别为空！', '父类别并非为空！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.4 GroupidNull 40-41
    // 40:isnt
    $gres = valid_key(40, self::$categories1_GroupidNull_isnt, Category::fulltableid(), $category, $keys, $vid, function (Category $category) {
      return $category->lastgroupid != null;
    }, '父类别不为空！', '父类别并非不为空！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    $GroupidNull_isnt = $keys->contains(self::$categories1_GroupidNull_isnt) && $gres->issuccess();
    // 41:is
    $gres = valid_key(41, self::$categories1_GroupidNull_is, Category::fulltableid(), $category, $keys, $vid, function (Category $category) {
      return $category->lastgroupid == null;
    }, '父类别为空！', '父类别并非为空！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.5 Type 100-119
    // 2.5.1 TypeOfficial 100-101
    // 100:isnt
    $gres = valid_key(100, self::$categories1_TypeOfficial_isnt, Category::fulltableid(), $category, $keys, $vid, function (Category $category) {
      return $category->category != 'official';
    }, '类别不是官方！', '类别并非不是官方！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 101:is
    $gres = valid_key(101, self::$categories1_TypeOfficial_is, Category::fulltableid(), $category, $keys, $vid, function (Category $category) {
      return $category->category == 'official';
    }, '类别是官方！', '类别并非官方！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.5.2 TypeCategory 105-106
    // 105:isnt
    $gres = valid_key(105, self::$categories1_TypeCategory_isnt, Category::fulltableid(), $category, $keys, $vid, function (Category $category) {
      return $category->category != 'category';
    }, '类别不是类别！', '类别并非不是类别！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 106:is
    $gres = valid_key(106, self::$categories1_TypeCategory_is, Category::fulltableid(), $category, $keys, $vid, function (Category $category) {
      return $category->category == 'category';
    }, '类别是类别！', '类别并非类别！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.5.3 TypeAlbum 110-111
    // 110:isnt
    $gres = valid_key(110, self::$categories1_TypeAlbum_isnt, Category::fulltableid(), $category, $keys, $vid, function (Category $category) {
      return $category->category != 'album';
    }, '类别不是相册！', '类别并非不是相册！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 111:is
    $gres = valid_key(111, self::$categories1_TypeAlbum_is, Category::fulltableid(), $category, $keys, $vid, function (Category $category) {
      return $category->category == 'album';
    }, '类别是相册！', '类别并非相册！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.5.4 TypeGuided 115-116
    // 115:isnt
    $gres = valid_key(115, self::$categories1_TypeGuided_isnt, Category::fulltableid(), $category, $keys, $vid, function (Category $category) {
      return $category->category != 'guided';
    }, '类别不是指引！', '类别并非不是指引！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 116:is
    $gres = valid_key(116, self::$categories1_TypeGuided_is, Category::fulltableid(), $category, $keys, $vid, function (Category $category) {
      return $category->category == 'guided';
    }, '类别是指引！', '类别并非指引！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${'categories' . $vid . '_default'});
    if (validtable($keys, 'categories' . $vid)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4

    // 101.11.userById
    $gres_userByAdminuid = $this->validate_userById($category->adminuid, $keys);
    if ($gres_userByAdminuid && !$gres_userByAdminuid->issuccess()) {
      return $gres_userByAdminuid;
    }
    // 202.11.groupById
    if ($GroupidNull_isnt) {
      $gres_groupById = $this->validate_groupById($category->groupById, $keys);
      if ($gres_groupById && !$gres_groupById->issuccess()) {
        return $gres_groupById;
      }
    }
    // 901.11.categoriesByFid
    if ($FidNull_isnt) {
      $gres_categoriesByFid = $this->validate_categoriesByFid($category->fid, $keys);
      if ($gres_categoriesByFid && !$gres_categoriesByFid->issuccess()) {
        return $gres_categoriesByFid;
      }
    }

    // 5
    return $this->respond_success(0, '单个类别验证成功！');
  }
}
