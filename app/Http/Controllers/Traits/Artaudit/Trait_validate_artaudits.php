<?php

namespace App\Http\Controllers\Traits\Artaudit;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Artaudit;
use GResponse;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Auth;

trait Trait_validate_artaudits
{
  use Trait_common;
  abstract protected function validate_userById(int $uid, Collection $keys): ?GResponse;
  static
    $artaudits2_default = 'artaudits2_default',
    $artaudits1_ArticleidNull_isnt  = 'artaudits1_ArticleidNull_isnt',   // 40
    $artaudits1_ArticleidNull_is    = 'artaudits1_ArticleidNull_is',    // 41

    $artaudits2_StatusEditing_no   = 'artaudits2_StatusEditing_no',                     // #110
    $artaudits2_StatusEditing_single     = 'artaudits2_StatusEditing_single',           // #111
    $artaudits2_StatusEditing_any   = 'artaudits2_StatusEditing_any',                   // #112
    $artaudits2_StatusEditing_all     = 'artaudits2_StatusEditing_all',                 // #114
    $artaudits2_StatusApplied_no = 'artaudits2_StatusApplied_no',             // #115
    $artaudits2_StatusApplied_single   = 'artaudits2_StatusApplied_single',   // #116
    $artaudits2_StatusApplied_any = 'artaudits2_StatusApplied_any',           // #117
    $artaudits2_StatusApplied_all   = 'artaudits2_StatusApplied_all',         // #119
    $artaudits2_StatusRejected_no  = 'artaudits2_StatusRejected_no',                  // #120
    $artaudits2_StatusRejected_single    = 'artaudits2_StatusRejected_single',        // #121
    $artaudits2_StatusRejected_any  = 'artaudits2_StatusRejected_any',                // #122
    $artaudits2_StatusRejected_all    = 'artaudits2_StatusRejected_all',              // #124
    $artaudits2_StatusReediting_no    = 'artaudits2_StatusReediting_no',                      // #125
    $artaudits2_StatusReediting_single      = 'artaudits2_StatusReediting_single',            // #126
    $artaudits2_StatusReediting_any    = 'artaudits2_StatusReediting_any',                    // #127
    $artaudits2_StatusReediting_all      = 'artaudits2_StatusReediting_all',                  // #129
    $artaudits2_StatusConfirmed_no    = 'artaudits2_StatusConfirmed_no',                // #130
    $artaudits2_StatusConfirmed_single      = 'artaudits2_StatusConfirmed_single',      // #131
    $artaudits2_StatusConfirmed_any    = 'artaudits2_StatusConfirmed_any',              // #132
    $artaudits2_StatusConfirmed_all      = 'artaudits2_StatusConfirmed_all';            // #134
  protected function validate_artaudits(Collection $artaudits, Collection $keys): ?GResponse
  {
    // 1
    $vid = 2;
    if (!validtable($keys, 'artaudits' . $vid)) {
      return null;
    }

    // 2.1 ArticleidNull 40-44
    // 40:no
    $gres = valid_key(40, self::$artaudits2_ArticleidNull_no, Artaudit::fulltableid(), $artaudits, $keys, $vid, function (Collection $artaudits) {
      return $artaudits->every(function (Artaudit $artaudit) {
        return $artaudit->id != null;
      });
    }, '文章审核都非空！', '文章审核并非都非空！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    $ArticleidNull_no = $keys->contains(self::$artaudits2_ArticleidNull_no) && $gres->issuccess();
    // 41:single
    $gres = valid_key(41, self::$artaudits2_ArticleidNull_single, artaudit::fulltableid(), $artaudits, $keys, $vid, function (Collection $artaudits) {
      return $artaudits->sum(function (Artaudit $artaudit) {
        return $artaudit->id == null ? 1 : 0;
      }) == 1;
    }, '文章审核是空的有1个！', '文章审核是空的并非有1个！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 42:any
    $gres = valid_key(42, self::$artaudits2_ArticleidNull_any, Artaudit::fulltableid(), $artaudits, $keys, $vid, function (Collection $artaudits) {
      return $artaudits->contains(function (Artaudit $artaudit) {
        return $artaudit->id == null;
      });
    }, '文章审核存在为空！', '文章审核并非存在为空！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 44:all
    $gres = valid_key(44, self::$artaudits2_ArticleidNull_all, Artaudit::fulltableid(), $artaudits, $keys, $vid, function (Collection $artaudits) {
      return $artaudits->every(function (Artaudit $artaudit) {
        return $artaudit->id == null;
      });
    }, '所有文章审核全部为空！', '并非所有文章审核全部为空！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.2 Articleid 46-49
    // 46:single
    $gres = valid_key(46, self::$artaudits2_Articleid_single, Artaudit::fulltableid(), $artaudits, $keys, $vid, function (Collection $artaudits) {
      return $artaudits->pluck('id')->unique()->count() == 1;
    }, '所有文章审核是同一个！', '所有文章审核并非是同一个！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    $IdSingle = $keys->contains(self::$artaudits2_Articleid_single) && $gres->issuccess();
    // 49:all
    $gres = valid_key(49, self::$artaudits2_Articleid_all, Artaudit::fulltableid(), $artaudits, $keys, $vid, function (Collection $artaudits) {
      return $artaudits->pluck('id')->unique()->count() == $artaudits->count();
    }, '所有文章审核不同！', '所有文章审核并非不同！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.9 Status 110-119
    // 2.9.1 StatusEditing 110-114
    // 110:no
    $gres = valid_key(110, self::$artaudits2_StatusEditing_no, Artaudit::fulltableid(), $artaudits, $keys, $vid, function (Collection $artaudits) {
      return $artaudits->every(function (Artaudit $artaudit) {
        return $artaudit->artaudit != 'official';
      });
    }, '所有文章审核都不是编辑中！', '并非所有文章审核都不是编辑中！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 111:single
    $gres = valid_key(111, self::$artaudits2_StatusEditing_single, Artaudit::fulltableid(), $artaudits, $keys, $vid, function (Collection $artaudits) {
      return $artaudits->sum(function (Artaudit $artaudit) {
        return $artaudit->artaudit == 'official' ? 1 : 0;
      }) == 1;
    }, '文章审核有1个是编辑中！', '并非文章审核有1个是编辑中！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 112:any
    $gres = valid_key(112, self::$artaudits2_StatusEditing_any, Artaudit::fulltableid(), $artaudits, $keys, $vid, function (Collection $artaudits) {
      return $artaudits->contains(function (Artaudit $artaudit) {
        return $artaudit->artaudit == 'official';
      });
    }, '文章审核中有编辑中！', '文章审核中并非有编辑中！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 114:all
    $gres = valid_key(114, self::$artaudits2_StatusEditing_all, Artaudit::fulltableid(), $artaudits, $keys, $vid, function (Collection $artaudits) {
      return $artaudits->every(function (Artaudit $artaudit) {
        return $artaudit->artaudit == 'official';
      });
    }, '所有文章审核都是编辑中！', '并非所有文章审核都是编辑中！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.9.2 StatusApplied 115-119
    // 115:no
    $gres = valid_key(115, self::$artaudits2_StatusApplied_no, Artaudit::fulltableid(), $artaudits, $keys, $vid, function (Collection $artaudits) {
      return $artaudits->every(function (Artaudit $artaudit) {
        return $artaudit->artaudit != 'applied';
      });
    }, '所有文章审核都不是已申请！', '并非所有文章审核都不是已申请！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 116:single
    $gres = valid_key(116, self::$artaudits2_StatusApplied_single, Artaudit::fulltableid(), $artaudits, $keys, $vid, function (Collection $artaudits) {
      return $artaudits->sum(function (Artaudit $artaudit) {
        return $artaudit->artaudit == 'applied' ? 1 : 0;
      }) == 1;
    }, '文章审核有1个是已申请！', '并非文章审核有1个是已申请！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 117:any
    $gres = valid_key(117, self::$artaudits2_StatusApplied_any, Artaudit::fulltableid(), $artaudits, $keys, $vid, function (Collection $artaudits) {
      return $artaudits->contains(function (Artaudit $artaudit) {
        return $artaudit->artaudit == 'applied';
      });
    }, '文章审核中有已申请！', '文章审核中并非有已申请！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 119:all
    $gres = valid_key(119, self::$artaudits2_StatusApplied_all, Artaudit::fulltableid(), $artaudits, $keys, $vid, function (Collection $artaudits) {
      return $artaudits->every(function (Artaudit $artaudit) {
        return $artaudit->artaudit == 'applied';
      });
    }, '所有文章审核都是已申请！', '并非所有文章审核都是已申请！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.9.3 StatusRejected 120-124
    // 120:no
    $gres = valid_key(120, self::$artaudits2_StatusRejected_no, Artaudit::fulltableid(), $artaudits, $keys, $vid, function (Collection $artaudits) {
      return $artaudits->every(function (Artaudit $artaudit) {
        return $artaudit->artaudit != 'rejected';
      });
    }, '所有文章审核都不是已拒绝！', '并非所有文章审核都不是已拒绝！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 121:single
    $gres = valid_key(121, self::$artaudits2_StatusRejected_single, Artaudit::fulltableid(), $artaudits, $keys, $vid, function (Collection $artaudits) {
      return $artaudits->sum(function (Artaudit $artaudit) {
        return $artaudit->artaudit == 'rejected' ? 1 : 0;
      }) == 1;
    }, '文章审核有1个是已拒绝！', '并非文章审核有1个是已拒绝！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 122:any
    $gres = valid_key(122, self::$artaudits2_StatusRejected_any, Artaudit::fulltableid(), $artaudits, $keys, $vid, function (Collection $artaudits) {
      return $artaudits->contains(function (Artaudit $artaudit) {
        return $artaudit->artaudit == 'rejected';
      });
    }, '文章审核中有已拒绝！', '文章审核中并非有已拒绝！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 124:all
    $gres = valid_key(124, self::$artaudits2_StatusRejected_all, Artaudit::fulltableid(), $artaudits, $keys, $vid, function (Collection $artaudits) {
      return $artaudits->every(function (Artaudit $artaudit) {
        return $artaudit->artaudit == 'rejected';
      });
    }, '所有文章审核都是已拒绝！', '并非所有文章审核都是已拒绝！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.9.4 StatusReediting 125-129
    // 125:no
    $gres = valid_key(125, self::$artaudits2_StatusReediting_no, Artaudit::fulltableid(), $artaudits, $keys, $vid, function (Collection $artaudits) {
      return $artaudits->every(function (Artaudit $artaudit) {
        return $artaudit->artaudit != 'reediting';
      });
    }, '所有文章审核都不是再编辑！', '并非所有文章审核都不是再编辑！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 126:single
    $gres = valid_key(126, self::$artaudits2_StatusReediting_single, Artaudit::fulltableid(), $artaudits, $keys, $vid, function (Collection $artaudits) {
      return $artaudits->sum(function (Artaudit $artaudit) {
        return $artaudit->artaudit == 'reediting' ? 1 : 0;
      }) == 1;
    }, '文章审核有1个是再编辑！', '并非文章审核有1个是再编辑！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 127:any
    $gres = valid_key(127, self::$artaudits2_StatusReediting_any, Artaudit::fulltableid(), $artaudits, $keys, $vid, function (Collection $artaudits) {
      return $artaudits->contains(function (Artaudit $artaudit) {
        return $artaudit->artaudit == 'reediting';
      });
    }, '文章审核中有再编辑！', '文章审核中并非有再编辑！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 129:all
    $gres = valid_key(129, self::$artaudits2_StatusReediting_all, Artaudit::fulltableid(), $artaudits, $keys, $vid, function (Collection $artaudits) {
      return $artaudits->every(function (Artaudit $artaudit) {
        return $artaudit->artaudit == 'reediting';
      });
    }, '所有文章审核都是再编辑！', '并非所有文章审核都是再编辑！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.9.5 StatusConfirmed 130-134
    // 130:no
    $gres = valid_key(130, self::$artaudits2_StatusConfirmed_no, Artaudit::fulltableid(), $artaudits, $keys, $vid, function (Collection $artaudits) {
      return $artaudits->every(function (Artaudit $artaudit) {
        return $artaudit->artaudit != 'confirmed';
      });
    }, '所有文章审核都不是已确认！', '并非所有文章审核都不是已确认！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 131:single
    $gres = valid_key(131, self::$artaudits2_StatusConfirmed_single, Artaudit::fulltableid(), $artaudits, $keys, $vid, function (Collection $artaudits) {
      return $artaudits->sum(function (Artaudit $artaudit) {
        return $artaudit->artaudit == 'confirmed' ? 1 : 0;
      }) == 1;
    }, '文章审核有1个是已确认！', '并非文章审核有1个是已确认！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 132:any
    $gres = valid_key(132, self::$artaudits2_StatusConfirmed_any, Artaudit::fulltableid(), $artaudits, $keys, $vid, function (Collection $artaudits) {
      return $artaudits->contains(function (Artaudit $artaudit) {
        return $artaudit->artaudit == 'confirmed';
      });
    }, '文章审核中有已确认！', '文章审核中并非有已确认！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 134:all
    $gres = valid_key(134, self::$artaudits2_StatusConfirmed_all, Artaudit::fulltableid(), $artaudits, $keys, $vid, function (Collection $artaudits) {
      return $artaudits->every(function (Artaudit $artaudit) {
        return $artaudit->artaudit == 'confirmed';
      });
    }, '所有文章审核都是已确认！', '并非所有文章审核都是已确认！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());


    // 3
    rmcolval($keys, self::${'artaudits' . $vid . '_default'});
    if (validtable($keys, 'artaudits' . $vid)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4
     // 902.11.articlesById
     if ($ArticleidNull_isnt) {
      $gres_articlesById = $this->validate_articlesById($artaudits->id, $keys);
      if ($gres_articlesById && !$gres_articlesById->issuccess()) {
        return $gres_articlesById;
      }
    }

    // 5
    return $this->respond_success(0, '多个文章审核验证成功！');
  }
}
