<?php

namespace App\Http\Controllers\Traits\Catarticle;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Catarticle;
use GResponse;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Auth;

trait Trait_validate_catarticles
{
  use Trait_common;
  //外部引用，注意修改传入的变量名称                      ↓↓↓↓↓
  abstract protected function validate_keywordById(int $keywordid, Collection $keys): ?GResponse;
  abstract protected function validate_categoriesById(int $id, Collection $keys): ?GResponse;

  static
    //根据记录验证器的编号设置
    $catarticles2_default = 'catarticles2_default',

    $catarticles2_CategoryidNull_no  = 'catarticles2_CategoryidNull_no',   // #40
    $catarticles2_CategoryidNull_single    = 'catarticles2_CategoryidNull_single',     // #41
    $catarticles2_CategoryidNull_any  = 'catarticles2_CategoryidNull_any',    //#42
    $catarticles2_CategoryidNull_all  = 'catarticles2_CategoryidNull_all',    //#44

    $catarticles2_Categoryid_single  = 'catarticles2_Categoryid_single',    //#46
    $catarticles2_Categoryid_all  = 'catarticles2_Categoryid_all';          //#49


  protected function validate_catarticle(Catarticle $catarticle, Collection $keys): ?GResponse
  {
    // 1
    $vid = 1;
    if (!validtable($keys, 'catarticles' . $vid)) {
      return null;
    }

    // 2.1 CategoryidNull 40-44
    // 40:no
    $gres = valid_key(40, self::$catarticles2_idNull_no, Catarticles::fulltableid(), $catarticles, $keys, $vid, function (Collection $catarticles) {
      return $catarticles->every(function (Catarticles $category) {
        return $catarticle->id != null;
      });
    }, '文章类别都非空！', '文章类别并非都非空！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    $idNull_no = $keys->contains(self::$catarticles2_idNull_no) && $gres->issuccess();
    // 41:single
    $gres = valid_key(41, self::$catarticles2_idNull_single, Catarticles::fulltableid(), $catarticles, $keys, $vid, function (Collection $catarticles) {
      return $catarticles->sum(function (Catarticles $catarticle) {
        return $catarticle->id == null ? 1 : 0;
      }) == 1;
    }, '文章类别是空的有1个！', '文章类别是空的并非有1个！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 42:any
    $gres = valid_key(42, self::$catarticles2_idNull_any, Catarticles::fulltableid(), $catarticles, $keys, $vid, function (Collection $catarticles) {
      return $catarticles->contains(function (Catarticles $catarticle) {
        return $catarticle->id == null;
      });
    }, '文章类别存在为空！', '文章类别并非存在为空！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 44:all
    $gres = valid_key(44, self::$catarticles2_idNull_all, Catarticles::fulltableid(), $catarticles, $keys, $vid, function (Collection $catarticles) {
      return $catarticles->every(function (Catarticles $catarticle) {
        return $catarticle->id == null;
      });
    }, '所有文章类别全部为空！', '并非所有文章类别全部为空！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.2 Categoryid 46-49
    // 46:single
    $gres = valid_key(46, self::$catarticles2_Id_single, Catarticles::fulltableid(), $catarticles, $keys, $vid, function (Collection $catarticles) {
      return $catarticles->pluck('id')->unique()->count() == 1;
    }, '所有文章类别是同一个！', '所有文章类别并非是同一个！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    $IdSingle = $keys->contains(self::$catarticles2_Id_single) && $gres->issuccess();
    // 49:all
    $gres = valid_key(49, self::$catarticles2_Id_all, Catarticles::fulltableid(), $catarticles, $keys, $vid, function (Collection $catarticles) {
      return $catarticles->pluck('id')->unique()->count() == $catarticles->count();
    }, '所有文章类别不同！', '所有文章类别并非不同！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${'catarticles' . $vid . '_default'});
    if (validtable($keys, 'catarticles' . $vid)) {
      klog(__FILE__, __LINE__, '存在未完成的多个文章类别验证！');
    }

    // 4
    // 901.11.categoriesById
    if ($CategoriesidNull_isnt) {
      $gres_categoriesById = $this->validate_categoriesById($catarticle->id, $keys);
      if ($gres_categoriesById && !$gres_categoriesById->issuccess()) {
        return $gres_categoriesById;
      }
    }
  
    // 5
    return $this->respond_success(0, '多个文章类别验证成功！');
  }
}
