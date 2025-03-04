<?php

namespace App\Http\Controllers\Traits\Catclick;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Catclick;
use GResponse;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Auth;

trait Trait_validate_catclick
{
  use Trait_common;
  //外部引用，注意修改传入的变量名称                      ↓↓↓↓↓
  abstract protected function validate_categoriesById(int $id, Collection $keys): ?GResponse;
  static
    //根据记录验证器的编号设置
    $catclicks2_default = 'catclicks2_default',

    $catclicks2_CategoryidNull_no  = 'catclicks2_CategoryidNull_no',   // #40
    $catclicks2_CategoryidNull_single    = 'catclicks2_CategoryidNull_single',     // #41
    $catclicks2_CategoryidNull_any  = 'catclicks2_CategoryidNull_any',    //#42
    $catclicks2_CategoryidNull_all  = 'catclicks2_CategoryidNull_all',    //#44

    $catclicks2_Categoryid_single  = 'catclicks2_Categoryid_single',    //#46
    $catclicks2_Categoryid_all  = 'catclicks2_Categoryid_all';          //#49

  protected function validate_catclick(Catclick $catclick, Collection $keys): ?GResponse
  {
    // 1
    $vid = 1;
    if (!validtable($keys, 'catclicks' . $vid)) {
      return null;
    }

    // 2.1 CategoryidNull 40-44
    // 40:no
    $gres = valid_key(40, self::$catclicks2_idNull_no, Catclick::fulltableid(), $catclicks, $keys, $vid, function (Collection $catclicks) {
      return $catclicks->every(function (Catclick $catclick) {
        return $catclick->id != null;
      });
    }, '类别都非空！', '类别并非都非空！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    $idNull_no = $keys->contains(self::$catclicks2_idNull_no) && $gres->issuccess();
    // 41:single
    $gres = valid_key(41, self::$catclicks2_idNull_single, Catclick::fulltableid(), $catclicks, $keys, $vid, function (Collection $catclicks) {
      return $catclicks->sum(function (Catclick $catclick) {
        return $catclick->id == null ? 1 : 0;
      }) == 1;
    }, '类别是空的有1个！', '类别是空的并非有1个！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 42:any
    $gres = valid_key(42, self::$catclicks2_idNull_any, Catclick::fulltableid(), $catclicks, $keys, $vid, function (Collection $catclicks) {
      return $catclicks->contains(function (Catclick $catclick) {
        return $catclick->id == null;
      });
    }, '类别存在为空！', '类别并非存在为空！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 44:all
    $gres = valid_key(44, self::$catclicks2_idNull_all, Catclick::fulltableid(), $catclicks, $keys, $vid, function (Collection $catclicks) {
      return $catclicks->every(function (Catclick $catclick) {
        return $catclick->id == null;
      });
    }, '所有类别全部为空！', '并非所有类别全部为空！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.2 Categoryid 46-49
    // 46:single
    $gres = valid_key(46, self::$catclicks2_Id_single, Catclick::fulltableid(), $catclicks, $keys, $vid, function (Collection $catclicks) {
      return $catclicks->pluck('id')->unique()->count() == 1;
    }, '所有类别是同一个！', '所有类别并非是同一个！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    $IdSingle = $keys->contains(self::$catclicks2_Id_single) && $gres->issuccess();
    // 49:all
    $gres = valid_key(49, self::$catclicks2_Id_all, Catclick::fulltableid(), $catclicks, $keys, $vid, function (Collection $catclicks) {
      return $catclicks->pluck('id')->unique()->count() == $catclicks->count();
    }, '所有类别不同！', '所有类别并非不同！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${'catclicks' . $vid . '_default'});
    if (validtable($keys, 'catclicks' . $vid)) {
      klog(__FILE__, __LINE__, '存在未完成的多个类别点击验证！');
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
    return $this->respond_success(0, '多个类别点击验证成功！');
  }
}
