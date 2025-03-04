<?php

namespace App\Http\Controllers\Traits\Catcomment;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Catcomment;
use GResponse;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Auth;

trait Trait_validate_catcomment
{
  use Trait_common;
  //外部引用，注意修改传入的变量名称                      ↓↓↓↓↓
  abstract protected function validate_categoriesById(int $id, Collection $keys): ?GResponse;
  static
    //根据记录验证器的编号设置
    $catcomments2_default = 'catcomments2_default',

    $catcomments2_CategoryidNull_no  = 'catcomments2_CategoryidNull_no',   // #40
    $catcomments2_CategoryidNull_single    = 'catcomments2_CategoryidNull_single',     // #41
    $catcomments2_CategoryidNull_any  = 'catcomments2_CategoryidNull_any',    //#42
    $catcomments2_CategoryidNull_all  = 'catcomments2_CategoryidNull_all',    //#44

    $catcomments2_Categoryid_single  = 'catcomments2_Categoryid_single',    //#46
    $catcomments2_Categoryid_all  = 'catcomments2_Categoryid_all';          //#49

  protected function validate_catcomment(Catcomment $catcomment, Collection $keys): ?GResponse
  {
    // 1
    $vid = 1;
    if (!validtable($keys, 'catcomments' . $vid)) {
      return null;
    }

    // 2.1 CategoryidNull 40-44
    // 40:no
    $gres = valid_key(40, self::$catcomments2_idNull_no, Catcomment::fulltableid(), $catcomments, $keys, $vid, function (Collection $catcomments) {
      return $catcomments->every(function (Catcomment $catcomment) {
        return $catcomment->id != null;
      });
    }, '类别都非空！', '类别并非都非空！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    $idNull_no = $keys->contains(self::$catcomments2_idNull_no) && $gres->issuccess();
    // 41:single
    $gres = valid_key(41, self::$catcomments2_idNull_single, Catcomment::fulltableid(), $catcomments, $keys, $vid, function (Collection $catcomments) {
      return $catcomments->sum(function (Catcomment $catcomment) {
        return $catcomment->id == null ? 1 : 0;
      }) == 1;
    }, '类别是空的有1个！', '类别是空的并非有1个！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 42:any
    $gres = valid_key(42, self::$catcomments2_idNull_any, Catcomment::fulltableid(), $catcomments, $keys, $vid, function (Collection $catcomments) {
      return $catcomments->contains(function (Catcomment $catcomment) {
        return $catcomment->id == null;
      });
    }, '类别存在为空！', '类别并非存在为空！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 44:all
    $gres = valid_key(44, self::$catcomments2_idNull_all, Catcomment::fulltableid(), $catcomments, $keys, $vid, function (Collection $catcomments) {
      return $catcomments->every(function (Catcomment $catcomment) {
        return $catcomment->id == null;
      });
    }, '所有类别全部为空！', '并非所有类别全部为空！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.2 Categoryid 46-49
    // 46:single
    $gres = valid_key(46, self::$catcomments2_Id_single, Catcomment::fulltableid(), $catcomments, $keys, $vid, function (Collection $catcomments) {
      return $catcomments->pluck('id')->unique()->count() == 1;
    }, '所有类别是同一个！', '所有类别并非是同一个！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    $IdSingle = $keys->contains(self::$catcomments2_Id_single) && $gres->issuccess();
    // 49:all
    $gres = valid_key(49, self::$catcomments2_Id_all, Catcomment::fulltableid(), $catcomments, $keys, $vid, function (Collection $catcomments) {
      return $catcomments->pluck('id')->unique()->count() == $catcomments->count();
    }, '所有类别不同！', '所有类别并非不同！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${'catcomments' . $vid . '_default'});
    if (validtable($keys, 'catcomments' . $vid)) {
      klog(__FILE__, __LINE__, '存在未完成的多个类别评论验证！');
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
    return $this->respond_success(0, '多个类别评论验证成功！');
  }
}
