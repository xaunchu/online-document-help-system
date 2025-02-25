<?php

namespace App\Http\Controllers\Traits\Article;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Article;
use GResponse;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Auth;

trait Trait_validate_article
{
  use Trait_common;
  //外部引用，注意修改传入的变量名称                      ↓↓↓↓↓
  abstract protected function validate_userById_(int $auditorid, Collection $keys): ?GResponse;
  abstract protected function validate_userById(int $adminuid, Collection $keys): ?GResponse;
  static
    //根据记录验证器的编号设置
    $articles1_default = 'articles1_default',
    $articles1_AdminuidMe_isnt = 'articles1_AdminuidMe_isnt',   // 10
    $articles1_AdminuidMe_is   = 'articles1_AdminuidMe_is',     // 11
    $articles1_AuditoruidMe_isnt  = 'articles1_AuditoruidMe_isnt',   // 40
    $articles1_AuditoruidMe_is    = 'articles1_AuditoruidMe_is',     // 41
    $articles1_AuditoruidNull_isnt  = 'articles1_AuditoruidNull_isnt',   // 45
    $articles1_AuditoruidNull_is    = 'articles1_AuditoruidNull_is',     // 46
    $articles1_IspublicY_isnt = 'articles1_IspublicY_isnt',   // 60
    $articles1_IspublicY_is   = 'articles1_IspublicY_is',     // 61
    $articles1_IspublicN_isnt = 'articles1_IspublicN_isnt',   // 65
    $articles1_IspublicN_is   = 'articles1_IspublicN_is',     // 66
    $articles1_IsdeletedY_isnt = 'articles1_IsdeletedY_isnt',   // 70
    $articles1_IsdeletedY_is   = 'articles1_IsdeletedY_is',     // 71
    $articles1_IsdeletedN_isnt = 'articles1_IsdeletedN_isnt',   // 75
    $articles1_IsdeletedN_is   = 'articles1_IsdeletedN_is',     // 76
    $articles1_IslockedY_isnt = 'articles1_IslockedY_isnt',   // 80
    $articles1_IslockedY_is   = 'articles1_IslockedY_is',     // 81
    $articles1_IslockedN_isnt = 'articles1_IslockedN_isnt',   // 85
    $articles1_IslockedN_is   = 'articles1_IslockedN_is',     // 86
    $articles1_StatusEditing_isnt = 'articles1_StatusEditing_isnt',      // 100  **
    $articles1_StatusEditing_is   = 'articles1_StatusEditing_is',        // 101  **
    $articles1_StatusApplied_isnt = 'articles1_StatusApplied_isnt', // 105  **
    $articles1_StatusApplied_is   = 'articles1_StatusApplied_is',   // 106  **
    $articles1_StatusRejected_isnt    = 'articles1_StatusRejected_isnt',    // 110  **
    $articles1_StatusRejected_is      = 'articles1_StatusRejected_is',      // 111  **
    $articles1_StatusReediting_isnt   = 'articles1_StatusReediting_isnt',       // 115  **
    $articles1_StatusReediting_is     = 'articles1_StatusReediting_is',         // 116  **
    $articles1_StatusConfirmed_isnt   = 'articles1_StatusConfirmed_isnt',       // 120  **
    $articles1_StatusConfirmed_is     = 'articles1_StatusConfirmed_is';         // 121  **
  protected function validate_article(Article $article, Collection $keys): ?GResponse
  {
    // 1
    $vid = 1;
    if (!validtable($keys, 'articles' . $vid)) {
      return null;
    }

    // 2
    // 2.1 AdminuidMe 10-11
    // 10:isnt
    $gres = valid_key(10, self::$articles1_AdminuidMe_isnt, Article::fulltableid(), $article, $keys, $vid, function (Article $article) {
      return $article->adminuid != Auth::id();
    }, '文章管理员不是我！', '文章管理员并非不是我！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11:is
    $gres = valid_key(11, self::$articles1_AdminuidMe_is, Article::fulltableid(), $article, $keys, $vid, function (Article $article) {
      return $article->adminuid == Auth::id();
    }, '文章管理员是我！', '文章管理员并非是我！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.2 AuditoruidMe 40-41
    // 40:isnt
    $gres = valid_key(40, self::$articles1_AuditoruidMe_isnt, Article::fulltableid(), $article, $keys, $vid, function (Article $article) {
      return $article->auditoruid != Auth::id();
    }, '文章审核人不是我！', '文章审核人并非不是我！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11:is
    $gres = valid_key(41, self::$articles1_AuditoruidMe_is, Article::fulltableid(), $article, $keys, $vid, function (Article $article) {
      return $article->auditoruid == Auth::id();
    }, '文章审核人是我！', '文章审核人并非是我！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.3 AuditoruidNull 45-46
    // 45:isnt
    $gres = valid_key(45, self::$articles1_AuditoruidNull_isnt, Article::fulltableid(), $article, $keys, $vid, function (Article $article) {
      return $article->auditoruid != null;
    }, '文章审核人不为空！', '文章审核人并非不为空！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    $AuditoruidNull_isnt = $keys->contains(self::$articles1_AuditoruidNull_isnt) && $gres->issuccess();
    // 46:is
    $gres = valid_key(46, self::$articles1_AuditoruidNull_is, Article::fulltableid(), $article, $keys, $vid, function (Article $article) {
      return $article->auditoruid == null;
    }, '文章审核人为空！', '文章审核人并非为空！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.4 Ispublic 60-69
    // 2.4.1 IspublicY 60-61
    // 60:isnt
    $gres = valid_key(60, self::$articles1_IspublicY_isnt, Article::fulltableid(), $article, $keys, $vid, function (Article $article) {
      return $article->ispublic != 'y';
    }, '文章不是已公开！', '文章并非不是已公开！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 61:is
    $gres = valid_key(61, self::$articles1_IspublicY_is, Article::fulltableid(), $article, $keys, $vid, function (Article $article) {
      return $article->ispublic == 'y';
    }, '文章已公开！', '文章并非已公开！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.4.2 IspublicN 65-66
    // 65:isnt
    $gres = valid_key(65, self::$articles1_IspublicN_isnt, Article::fulltableid(), $article, $keys, $vid, function (Article $article) {
      return $article->ispublic != 'n';
    }, '文章不是未公开！', '文章并非不是未公开！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 66:is
    $gres = valid_key(66, self::$articles1_IspublicN_is, Article::fulltableid(), $article, $keys, $vid, function (Article $article) {
      return $article->ispublic == 'n';
    }, '文章未公开！', '文章并非未公开！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.5 Isdeleted 70-79
    // 2.5.1 IsdeletedY 70-71
    // 70:isnt
    $gres = valid_key(70, self::$articles1_IsdeletedY_isnt, Article::fulltableid(), $article, $keys, $vid, function (Article $article) {
      return $article->isdeleted != 'y';
    }, '文章不是已删除！', '文章并非不是已删除！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 71:is
    $gres = valid_key(71, self::$articles1_IsdeletedY_is, Article::fulltableid(), $article, $keys, $vid, function (Article $article) {
      return $article->isdeleted == 'y';
    }, '文章已删除！', '文章并非已删除！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.5.2 IsdeletedN 75-76
    // 75:isnt
    $gres = valid_key(75, self::$articles1_IsdeletedN_isnt, Article::fulltableid(), $article, $keys, $vid, function (Article $article) {
      return $article->isdeleted != 'n';
    }, '文章不是未删除！', '文章并非不是未删除！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 76:is
    $gres = valid_key(76, self::$articles1_IsdeletedN_is, Article::fulltableid(), $article, $keys, $vid, function (Article $article) {
      return $article->isdeleted == 'n';
    }, '文章未删除！', '文章并非未删除！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.6 Islocked 80-89
    // 2.6.1 IslockedY 80-81
    // 80:isnt
    $gres = valid_key(80, self::$articles1_IslockedY_isnt, Article::fulltableid(), $article, $keys, $vid, function (Article $article) {
      return $article->islocked != 'y';
    }, '文章不是已上锁！', '文章并非不是已上锁！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 81:is
    $gres = valid_key(81, self::$articles1_IslockedY_is, Article::fulltableid(), $article, $keys, $vid, function (Article $article) {
      return $article->islocked == 'y';
    }, '文章已上锁！', '文章并非已上锁！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.6.2 IslockedN 85-86
    // 85:isnt
    $gres = valid_key(85, self::$articles1_IslockedN_isnt, Article::fulltableid(), $article, $keys, $vid, function (Article $article) {
      return $article->islocked != 'n';
    }, '文章不是未上锁！', '文章并非不是未上锁！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 86:is
    $gres = valid_key(86, self::$articles1_IslockedN_is, Article::fulltableid(), $article, $keys, $vid, function (Article $article) {
      return $article->islocked == 'n';
    }, '文章未上锁！', '文章并非未上锁！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.7 Status 100-119
    // 2.7.1 StatusEditing 100-101
    // 100:isnt
    $gres = valid_key(100, self::$articles1_StatusEditing_isnt, Article::fulltableid(), $article, $keys, $vid, function (Article $article) {
      return $article->article != 'editing';
    }, '文章不是编辑中！', '文章并非不是编辑中！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 101:is
    $gres = valid_key(101, self::$articles1_StatusEditing_is, Article::fulltableid(), $article, $keys, $vid, function (Article $article) {
      return $article->article == 'editing';
    }, '文章是编辑中！', '文章并非编辑中！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.7.2 StatusApplied 105-106
    // 105:isnt
    $gres = valid_key(105, self::$articles1_StatusApplied_isnt, Article::fulltableid(), $article, $keys, $vid, function (Article $article) {
      return $article->article != 'applied';
    }, '文章不是已申请！', '文章并非不是已申请！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 106:is
    $gres = valid_key(106, self::$articles1_StatusApplied_is, Article::fulltableid(), $article, $keys, $vid, function (Article $article) {
      return $article->article == 'applied';
    }, '文章是已申请！', '文章并非已申请！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.7.3 StatusRejected 110-111
    // 110:isnt
    $gres = valid_key(110, self::$articles1_StatusRejected_isnt, Article::fulltableid(), $article, $keys, $vid, function (Article $article) {
      return $article->article != 'rejected';
    }, '文章不是已拒绝！', '文章并非不是已拒绝！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 111:is
    $gres = valid_key(111, self::$articles1_StatusRejected_is, Article::fulltableid(), $article, $keys, $vid, function (Article $article) {
      return $article->article == 'rejected';
    }, '文章是已拒绝！', '文章并非已拒绝！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.7.4 StatusReediting 115-116
    // 115:isnt
    $gres = valid_key(115, self::$articles1_StatusReediting_isnt, Article::fulltableid(), $article, $keys, $vid, function (Article $article) {
      return $article->article != 'reediting';
    }, '文章不是再编辑！', '文章并非不是再编辑！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 116:is
    $gres = valid_key(116, self::$articles1_StatusReediting_is, Article::fulltableid(), $article, $keys, $vid, function (Article $article) {
      return $article->article == 'reediting';
    }, '文章是再编辑！', '文章并非再编辑！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.7.5 StatusConfirmed 120-121
    // 120:isnt
    $gres = valid_key(120, self::$articles1_StatusConfirmed_isnt, Article::fulltableid(), $article, $keys, $vid, function (Article $article) {
      return $article->article != 'confirmed';
    }, '文章不是已确认！', '文章并非不是已确认！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 121:is
    $gres = valid_key(121, self::$articles1_StatusConfirmed_is, Article::fulltableid(), $article, $keys, $vid, function (Article $article) {
      return $article->article == 'confirmed';
    }, '文章是已确认！', '文章并非已确认！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${'articles' . $vid . '_default'});
    if (validtable($keys, 'articles' . $vid)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4

    // 101.11.userById
    $gres_userByAdminuid = $this->validate_userById($article->adminuid, $keys);
    if ($gres_userByAdminuid && !$gres_userByAdminuid->issuccess()) {
      return $gres_userByAdminuid;
    }
    // 101.11.userById
    $gres_userByAuditoruid = $this->validate_userById_($article->auditorid, $keys);
    if ($gres_userByAuditoruid && !$gres_userByAuditoruid->issuccess()) {
      return $gres_userByAuditoruid;
    }

    // 5
    return $this->respond_success(0, '单个类别验证成功！');
  }
}
