<?php

namespace App\Http\Controllers\Traits\Article;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Article;
use GResponse;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Auth;

trait Trait_validate_articles
{
  use Trait_common;
  abstract protected function validate_userById(int $uid, Collection $keys): ?GResponse;
  static
    $articles2_default = 'articles2_default',
    $articles2_AdminuidMe_no      = 'articles2_AdminuidMe_no',          // #10
    $articles2_AdminuidMe_single   = 'articles2_AdminuidMe_single',     // #11
    $articles2_AdminuidMe_any = 'articles2_AdminuidMe_any',             // #12
    $articles2_AdminuidMe_all   = 'articles2_AdminuidMe_all',           // #14
    $articles2_Adminuid_single   = 'articles2_Adminuid_single',     // #16
    $articles2_Adminuid_all   = 'articles2_Adminuid_all',           // #19

    $articles2_AuditoruidMe_no      = 'articles2_AuditoruidMe_no',          // #40
    $articles2_AuditoruidMe_single   = 'articles2_AuditoruidMe_single',     // #41
    $articles2_AuditoruidMe_any = 'articles2_AuditoruidMe_any',             // #42
    $articles2_AuditoruidMe_all   = 'articles2_AuditoruidMe_all',           // #44
    $articles2_AuditoruidNull_no      = 'articles2_AuditoruidNull_no',          // #45
    $articles2_AuditoruidNull_single   = 'articles2_AuditoruidNull_single',     // #46
    $articles2_AuditoruidNull_any = 'articles2_AuditoruidNull_any',             // #47
    $articles2_AuditoruidNull_all   = 'articles2_AuditoruidNull_all',           // #49
    $articles2_Auditoruid_single   = 'articles2_Auditoruid_single',     // #51
    $articles2_Auditoruid_all   = 'articles2_Auditoruid_all',           // #54

    $articles2_IspublicY_no       = 'articles2_IspublicY_no',       // 60
    $articles2_IspublicY_single   = 'articles2_IspublicY_single',   // 61
    $articles2_IspublicY_any      = 'articles2_IspublicY_any',      // 62
    $articles2_IspublicY_all      = 'articles2_IspublicY_all',      // 64
    $articles2_IspublicN_no       = 'articles2_IspublicN_no',       // 65
    $articles2_IspublicN_single   = 'articles2_IspublicN_single',   // 66
    $articles2_IspublicN_any      = 'articles2_IspublicN_any',      // 67
    $articles2_IspublicN_all      = 'articles2_IspublicN_all',      // 69

    $articles2_IsdeletedY_no       = 'articles2_IsdeletedY_no',       // 70
    $articles2_IsdeletedY_single   = 'articles2_IsdeletedY_single',   // 71
    $articles2_IsdeletedY_any      = 'articles2_IsdeletedY_any',      // 72
    $articles2_IsdeletedY_all      = 'articles2_IsdeletedY_all',      // 74
    $articles2_IsdeletedN_no       = 'articles2_IsdeletedN_no',       // 75
    $articles2_IsdeletedN_single   = 'articles2_IsdeletedN_single',   // 76
    $articles2_IsdeletedN_any      = 'articles2_IsdeletedN_any',      // 77
    $articles2_IsdeletedN_all      = 'articles2_IsdeletedN_all',      // 79

    $articles2_IslockedY_no       = 'articles2_IslockedY_no',       // 80
    $articles2_IslockedY_single   = 'articles2_IslockedY_single',   // 81
    $articles2_IslockedY_any      = 'articles2_IslockedY_any',      // 82
    $articles2_IslockedY_all      = 'articles2_IslockedY_all',      // 84
    $articles2_IslockedN_no       = 'articles2_IslockedN_no',       // 85
    $articles2_IslockedN_single   = 'articles2_IslockedN_single',   // 86
    $articles2_IslockedN_any      = 'articles2_IslockedN_any',      // 87
    $articles2_IslockedN_all      = 'articles2_IslockedN_all',      // 89

    $articles2_StatusEditing_no   = 'articles2_StatusEditing_no',                     // #110
    $articles2_StatusEditing_single     = 'articles2_StatusEditing_single',           // #111
    $articles2_StatusEditing_any   = 'articles2_StatusEditing_any',                   // #112
    $articles2_StatusEditing_all     = 'articles2_StatusEditing_all',                 // #114
    $articles2_StatusApplied_no = 'articles2_StatusApplied_no',             // #115
    $articles2_StatusApplied_single   = 'articles2_StatusApplied_single',   // #116
    $articles2_StatusApplied_any = 'articles2_StatusApplied_any',           // #117
    $articles2_StatusApplied_all   = 'articles2_StatusApplied_all',         // #119
    $articles2_StatusRejected_no  = 'articles2_StatusRejected_no',                  // #120
    $articles2_StatusRejected_single    = 'articles2_StatusRejected_single',        // #121
    $articles2_StatusRejected_any  = 'articles2_StatusRejected_any',                // #122
    $articles2_StatusRejected_all    = 'articles2_StatusRejected_all',              // #124
    $articles2_StatusReediting_no    = 'articles2_StatusReediting_no',                      // #125
    $articles2_StatusReediting_single      = 'articles2_StatusReediting_single',            // #126
    $articles2_StatusReediting_any    = 'articles2_StatusReediting_any',                    // #127
    $articles2_StatusReediting_all      = 'articles2_StatusReediting_all',                  // #129
    $articles2_StatusConfirmed_no    = 'articles2_StatusConfirmed_no',                // #130
    $articles2_StatusConfirmed_single      = 'articles2_StatusConfirmed_single',      // #131
    $articles2_StatusConfirmed_any    = 'articles2_StatusConfirmed_any',              // #132
    $articles2_StatusConfirmed_all      = 'articles2_StatusConfirmed_all';            // #134
  protected function validate_articles(Collection $articles, Collection $keys): ?GResponse
  {
    // 1
    $vid = 2;
    if (!validtable($keys, 'articles' . $vid)) {
      return null;
    }

    // 2
    // 2.1 AdminuidMe 10-14
    // 10:no
    $gres = valid_key(10, self::$articles2_AdminuidMe_no, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->every(function (Article $article) {
        return $article->adminuid != Auth::id();
      });
    }, '文章管理员中没有我！', '文章管理员并非没有我！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11:single
    $gres = valid_key(11, self::$articles2_AdminuidMe_single, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->sum(function (Article $article) {
        return $article->adminuid == Auth::id() ? 1 : 0;
      }) == 1;
    }, '文章管理员是我的有1个！', '文章管理员是我的并非有1个！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 12:any
    $gres = valid_key(12, self::$articles2_AdminuidMe_any, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->contains(function (Article $article) {
        return $article->adminuid == Auth::id();
      });
    }, '文章管理员有我！', '文章管理员并非有我！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 14:all
    $gres = valid_key(14, self::$articles2_AdminuidMe_all, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->every(function (Article $article) {
        return $article->adminuid == Auth::id();
      });
    }, '所有文章管理员都是我！', '并非所有文章管理员都是我！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.2 Adminuid 16-19
    // 16:single
    $present_Adminuid_single = $keys->contains(self::$articles2_Adminuid_single);
    $gres = valid_key(16, self::$articles2_Adminuid_single, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->pluck('adminuid')->unique()->count() == 1;
    }, '所有文章管理员都是同一个！', '所有文章管理员并非都是同一个！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    $Adminuid_single = $present_Adminuid_single && $gres->issuccess();
    // 19:all
    $gres = valid_key(19, self::$articles2_Adminuid_all, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->pluck('adminuid')->unique()->count() == $articles->count();
    }, '所有文章管理员不同！', '所有文章管理员并非不同！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());


    // 2.3 AuditoruidMe 40-44
    // 40:no
    $gres = valid_key(40, self::$articles2_AuditoruidMe_no, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->every(function (Article $article) {
        return $article->auditoruid != Auth::id();
      });
    }, '文章审核人中没有我！', '文章审核人并非没有我！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 41:single
    $gres = valid_key(41, self::$articles2_AuditoruidMe_single, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->sum(function (Article $article) {
        return $article->auditoruid == Auth::id() ? 1 : 0;
      }) == 1;
    }, '文章审核人是我的有1个！', '文章审核人是我的并非有1个！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 42:any
    $gres = valid_key(42, self::$articles2_AuditoruidMe_any, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->contains(function (Article $article) {
        return $article->auditoruid == Auth::id();
      });
    }, '文章审核人有我！', '文章审核人并非有我！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 44:all
    $gres = valid_key(44, self::$articles2_AuditoruidMe_all, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->every(function (Article $article) {
        return $article->auditoruid == Auth::id();
      });
    }, '所有文章审核人都是我！', '并非所有文章审核人都是我！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.4 AuditoruidNull 45-49
    // 45:no
    $present_AuditoruidNull_no = $keys->contains(self::$articles2_AuditoruidNull_no);
    $gres = valid_key(45, self::$articles2_AuditoruidNull_no, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->every(function (Article $article) {
        return $article->auditoruid != null;
      });
    }, '文章审核人都非空！', '文章审核人并非都非空！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    $AuditoruidNull_no =  $present_AuditoruidNull_no && $gres->issuccess();
    // 46:single
    $gres = valid_key(46, self::$articles2_AuditoruidNull_single, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->sum(function (Article $article) {
        return $article->auditoruid == null ? 1 : 0;
      }) == 1;
    }, '文章审核人是空的有1个！', '文章审核人是空的并非有1个！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 47:any
    $gres = valid_key(47, self::$articles2_AuditoruidNull_any, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->contains(function (Article $article) {
        return $article->auditoruid == null;
      });
    }, '文章审核人存在为空！', '文章审核人并非存在为空！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 49:all
    $gres = valid_key(49, self::$articles2_AuditoruidNull_all, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->every(function (Article $article) {
        return $article->auditoruid == null;
      });
    }, '所有文章审核人全部为空！', '并非所有文章审核人全部为空！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.5 Auditoruid 51-54
    // 51:single
    $present_Auditoruid_single = $keys->contains(self::$articles2_Auditoruid_single);
    $gres = valid_key(51, self::$articles2_Auditoruid_single, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->pluck('auditoruid')->unique()->count() == 1;
    }, '所有文章审核人都是同一个！', '所有文章审核人并非都是同一个！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    $Auditoruid_single = $present_Auditoruid_single && $gres->issuccess();
    // 54:all
    $gres = valid_key(54, self::$articles2_Auditoruid_all, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->pluck('auditoruid')->unique()->count() == $articles->count();
    }, '所有文章审核人不同！', '所有文章审核人并非不同！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());


    // 2.6 IspublicY/N 60-69
    // 2.6.1 IspublicY 60-64
    // 60:no
    $gres = valid_key(60, self::$articles2_IspublicY_no, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->every(function (Article $article) {
        return $article->ispublic != 'y';
      });
    }, '所有文章都不是已公开！', '并非所有文章都不是已公开！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 61:single
    $gres = valid_key(61, self::$articles2_IspublicY_single, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->sum(function (Article $article) {
        return $article->ispublic == 'y' ? 1 : 0;
      }) == 1;
    }, '有1个已公开的文章！', '并非有1个已公开的文章！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 62:any
    $gres = valid_key(62, self::$articles2_IspublicY_any, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->contains(function (Article $article) {
        return $article->ispublic == 'y';
      });
    }, '存在已公开的文章！', '已公开的文章并不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 64:all
    $gres = valid_key(64, self::$articles2_IspublicY_all, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->every(function (Article $article) {
        return $article->ispublic == 'y';
      });
    }, '所有文章都已公开！', '并非所有文章都已公开！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.6.2 IspublicN 65-69
    // 65:no
    $gres = valid_key(65, self::$articles2_IspublicN_no, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->every(function (Article $article) {
        return $article->ispublic != 'n';
      });
    }, '所有文章都不是未公开！', '并非所有文章都不是未公开！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 66:single
    $gres = valid_key(66, self::$articles2_IspublicN_single, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->sum(function (Article $article) {
        return $article->ispublic == 'n' ? 1 : 0;
      }) == 1;
    }, '有1个未公开的文章！', '并非有1个未公开的文章！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 67:any
    $gres = valid_key(67, self::$articles2_IspublicN_any, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->contains(function (Article $article) {
        return $article->ispublic == 'n';
      });
    }, '存在未公开的文章！', '未公开的文章并不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 69:all
    $gres = valid_key(69, self::$articles2_IspublicN_all, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->every(function (Article $article) {
        return $article->ispublic == 'n';
      });
    }, '所有文章都未公开！', '并非所有文章都未公开！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());


    // 2.7 IsdeletedY/N 70-79
    // 2.7.1 IsdeletedY 70-74
    // 70:no
    $gres = valid_key(70, self::$articles2_IsdeletedY_no, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->every(function (Article $article) {
        return $article->isdeleted != 'y';
      });
    }, '所有文章都不是已删除！', '并非所有文章都不是已删除！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 71:single
    $gres = valid_key(71, self::$articles2_IsdeletedY_single, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->sum(function (Article $article) {
        return $article->isdeleted == 'y' ? 1 : 0;
      }) == 1;
    }, '有1个已删除的文章！', '并非有1个已删除的文章！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 72:any
    $gres = valid_key(72, self::$articles2_IsdeletedY_any, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->contains(function (Article $article) {
        return $article->isdeleted == 'y';
      });
    }, '存在已删除的文章！', '已删除的文章并不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 74:all
    $gres = valid_key(74, self::$articles2_IsdeletedY_all, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->every(function (Article $article) {
        return $article->isdeleted == 'y';
      });
    }, '所有文章都已删除！', '并非所有文章都已删除！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.7.2 IsdeletedN 75-79
    // 75:no
    $gres = valid_key(75, self::$articles2_IsdeletedN_no, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->every(function (Article $article) {
        return $article->isdeleted != 'n';
      });
    }, '所有文章都不是未删除！', '并非所有文章都不是未删除！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 76:single
    $gres = valid_key(76, self::$articles2_IsdeletedN_single, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->sum(function (Article $article) {
        return $article->isdeleted == 'n' ? 1 : 0;
      }) == 1;
    }, '有1个未删除的文章！', '并非有1个未删除的文章！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 77:any
    $gres = valid_key(77, self::$articles2_IsdeletedN_any, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->contains(function (Article $article) {
        return $article->isdeleted == 'n';
      });
    }, '存在未删除的文章！', '未删除的文章并不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 79:all
    $gres = valid_key(79, self::$articles2_IsdeletedN_all, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->every(function (Article $article) {
        return $article->isdeleted == 'n';
      });
    }, '所有文章都未删除！', '并非所有文章都未删除！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.8 IslockedY/N 80-89
    // 2.8.1 IslockedY 80-84
    // 80:no
    $gres = valid_key(80, self::$articles2_IslockedY_no, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->every(function (Article $article) {
        return $article->islocked != 'y';
      });
    }, '所有文章都不是已上锁！', '并非所有文章都不是已上锁！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 81:single
    $gres = valid_key(81, self::$articles2_IslockedY_single, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->sum(function (Article $article) {
        return $article->islocked == 'y' ? 1 : 0;
      }) == 1;
    }, '有1个已上锁的文章！', '并非有1个已上锁的文章！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 82:any
    $gres = valid_key(82, self::$articles2_IslockedY_any, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->contains(function (Article $article) {
        return $article->islocked == 'y';
      });
    }, '存在已上锁的文章！', '已上锁的文章并不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 84:all
    $gres = valid_key(84, self::$articles2_IslockedY_all, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->every(function (Article $article) {
        return $article->islocked == 'y';
      });
    }, '所有文章都已上锁！', '并非所有文章都已上锁！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.8.2 IslockedN 85-89
    // 85:no
    $gres = valid_key(85, self::$articles2_IslockedN_no, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->every(function (Article $article) {
        return $article->islocked != 'n';
      });
    }, '所有文章都不是未上锁！', '并非所有文章都不是未上锁！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 86:single
    $gres = valid_key(86, self::$articles2_IslockedN_single, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->sum(function (Article $article) {
        return $article->islocked == 'n' ? 1 : 0;
      }) == 1;
    }, '有1个未上锁的文章！', '并非有1个未上锁的文章！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 87:any
    $gres = valid_key(87, self::$articles2_IslockedN_any, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->contains(function (Article $article) {
        return $article->islocked == 'n';
      });
    }, '存在未上锁的文章！', '未上锁的文章并不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 89:all
    $gres = valid_key(89, self::$articles2_IslockedN_all, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->every(function (Article $article) {
        return $article->islocked == 'n';
      });
    }, '所有文章都未上锁！', '并非所有文章都未上锁！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.9 Status 110-119
    // 2.9.1 StatusEditing 110-114
    // 110:no
    $gres = valid_key(110, self::$articles2_StatusEditing_no, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->every(function (Article $article) {
        return $article->article != 'official';
      });
    }, '所有文章都不是编辑中！', '并非所有文章都不是编辑中！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 111:single
    $gres = valid_key(111, self::$articles2_StatusEditing_single, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->sum(function (Article $article) {
        return $article->article == 'official' ? 1 : 0;
      }) == 1;
    }, '文章有1个是编辑中！', '并非文章有1个是编辑中！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 112:any
    $gres = valid_key(112, self::$articles2_StatusEditing_any, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->contains(function (Article $article) {
        return $article->article == 'official';
      });
    }, '文章中有编辑中！', '文章中并非有编辑中！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 114:all
    $gres = valid_key(114, self::$articles2_StatusEditing_all, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->every(function (Article $article) {
        return $article->article == 'official';
      });
    }, '所有文章都是编辑中！', '并非所有文章都是编辑中！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.9.2 StatusApplied 115-119
    // 115:no
    $gres = valid_key(115, self::$articles2_StatusApplied_no, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->every(function (Article $article) {
        return $article->article != 'applied';
      });
    }, '所有文章都不是已申请！', '并非所有文章都不是已申请！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 116:single
    $gres = valid_key(116, self::$articles2_StatusApplied_single, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->sum(function (Article $article) {
        return $article->article == 'applied' ? 1 : 0;
      }) == 1;
    }, '文章有1个是已申请！', '并非文章有1个是已申请！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 117:any
    $gres = valid_key(117, self::$articles2_StatusApplied_any, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->contains(function (Article $article) {
        return $article->article == 'applied';
      });
    }, '文章中有已申请！', '文章中并非有已申请！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 119:all
    $gres = valid_key(119, self::$articles2_StatusApplied_all, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->every(function (Article $article) {
        return $article->article == 'applied';
      });
    }, '所有文章都是已申请！', '并非所有文章都是已申请！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.9.3 StatusRejected 120-124
    // 120:no
    $gres = valid_key(120, self::$articles2_StatusRejected_no, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->every(function (Article $article) {
        return $article->article != 'rejected';
      });
    }, '所有文章都不是已拒绝！', '并非所有文章都不是已拒绝！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 121:single
    $gres = valid_key(121, self::$articles2_StatusRejected_single, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->sum(function (Article $article) {
        return $article->article == 'rejected' ? 1 : 0;
      }) == 1;
    }, '文章有1个是已拒绝！', '并非文章有1个是已拒绝！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 122:any
    $gres = valid_key(122, self::$articles2_StatusRejected_any, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->contains(function (Article $article) {
        return $article->article == 'rejected';
      });
    }, '文章中有已拒绝！', '文章中并非有已拒绝！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 124:all
    $gres = valid_key(124, self::$articles2_StatusRejected_all, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->every(function (Article $article) {
        return $article->article == 'rejected';
      });
    }, '所有文章都是已拒绝！', '并非所有文章都是已拒绝！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.9.4 StatusReediting 125-129
    // 125:no
    $gres = valid_key(125, self::$articles2_StatusReediting_no, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->every(function (Article $article) {
        return $article->article != 'reediting';
      });
    }, '所有文章都不是再编辑！', '并非所有文章都不是再编辑！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 126:single
    $gres = valid_key(126, self::$articles2_StatusReediting_single, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->sum(function (Article $article) {
        return $article->article == 'reediting' ? 1 : 0;
      }) == 1;
    }, '文章有1个是再编辑！', '并非文章有1个是再编辑！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 127:any
    $gres = valid_key(127, self::$articles2_StatusReediting_any, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->contains(function (Article $article) {
        return $article->article == 'reediting';
      });
    }, '文章中有再编辑！', '文章中并非有再编辑！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 129:all
    $gres = valid_key(129, self::$articles2_StatusReediting_all, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->every(function (Article $article) {
        return $article->article == 'reediting';
      });
    }, '所有文章都是再编辑！', '并非所有文章都是再编辑！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.9.5 StatusConfirmed 130-134
    // 130:no
    $gres = valid_key(130, self::$articles2_StatusConfirmed_no, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->every(function (Article $article) {
        return $article->article != 'confirmed';
      });
    }, '所有文章都不是已确认！', '并非所有文章都不是已确认！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 131:single
    $gres = valid_key(131, self::$articles2_StatusConfirmed_single, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->sum(function (Article $article) {
        return $article->article == 'confirmed' ? 1 : 0;
      }) == 1;
    }, '文章有1个是已确认！', '并非文章有1个是已确认！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 132:any
    $gres = valid_key(132, self::$articles2_StatusConfirmed_any, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->contains(function (Article $article) {
        return $article->article == 'confirmed';
      });
    }, '文章中有已确认！', '文章中并非有已确认！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 134:all
    $gres = valid_key(134, self::$articles2_StatusConfirmed_all, Article::fulltableid(), $articles, $keys, $vid, function (Collection $articles) {
      return $articles->every(function (Article $article) {
        return $article->article == 'confirmed';
      });
    }, '所有文章都是已确认！', '并非所有文章都是已确认！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());


    // 3
    rmcolval($keys, self::${'articles' . $vid . '_default'});
    if (validtable($keys, 'articles' . $vid)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4
    // 101.11.userById
    if ($Adminuid_single) {
      $gres_userByAdminuid = $this->validate_userById($articles->first()->adminuid, $keys);
      if ($gres_userByAdminuid && !$gres_userByAdminuid->issuccess()) {
        return $gres_userByAdminuid;
      }
    }

    // 101.11.userById_
    if ($Auditoruid_single && $AuditoruidNull_no) {
      $gres_userByAuditoruid = $this->validate_userById($articles->first()->adminuid, $keys);
      if ($gres_userByAuditoruid && !$gres_userByAuditoruid->issuccess()) {
        return $gres_userByAuditoruid;
      }
    }

    // 5
    return $this->respond_success(0, '多个文章验证成功！');
  }
}
