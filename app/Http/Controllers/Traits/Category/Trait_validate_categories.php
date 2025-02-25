<?php

namespace App\Http\Controllers\Traits\Category;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Category;
use GResponse;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Auth;

trait Trait_validate_categories
{
  use Trait_common;
  //外部引用，注意修改传入的变量名称                      ↓↓↓↓↓
  abstract protected function validate_groupById(int $groupid, Collection $keys): ?GResponse;
  abstract protected function validate_categoriesByFid(int $fid, Collection $keys): ?GResponse;
  abstract protected function validate_userById(int $adminuid, Collection $keys): ?GResponse;
  static
    $categories2_default = 'categories2_default',
    $categories2_AdminuidMe_no      = 'categories2_AdminuidMe_no',          // #10
    $categories2_AdminuidMe_single   = 'categories2_AdminuidMe_single',     // #11
    $categories2_AdminuidMe_any = 'categories2_AdminuidMe_any',             // #12
    $categories2_AdminuidMe_all   = 'categories2_AdminuidMe_all',           // #14
    $categories2_Adminuid_single   = 'categories2_Adminuid_single',     // #16
    $categories2_Adminuid_all   = 'categories2_Adminuid_all',           // #19

    $categories2_IsenableY_no       = 'categories2_IsenableY_no',       // 20
    $categories2_IsenableY_single   = 'categories2_IsenableY_single',   // 21
    $categories2_IsenableY_any      = 'categories2_IsenableY_any',      // 22
    $categories2_IsenableY_all      = 'categories2_IsenableY_all',      // 24
    $categories2_IsenableN_no       = 'categories2_IsenableN_no',       // 25
    $categories2_IsenableN_single   = 'categories2_IsenableN_single',   // 26
    $categories2_IsenableN_any      = 'categories2_IsenableN_any',      // 27
    $categories2_IsenableN_all      = 'categories2_IsenableN_all',      // 29

    $categories2_FidNull_no      = 'categories2_FidNull_no',          // #30
    $categories2_FidNull_single   = 'categories2_FidNull_single',     // #31
    $categories2_FidNull_any = 'categories2_FidNull_any',             // #32
    $categories2_FidNull_all   = 'categories2_FidNull_all',           // #34
    $categories2_Fid_single   = 'categories2_Fid_single',     // #36
    $categories2_Fid_all   = 'categories2_Fid_all',           // #39

    $categories2_GroupidNull_no      = 'categories2_GroupidNull_no',          // #40
    $categories2_GroupidNull_single   = 'categories2_GroupidNull_single',     // #41
    $categories2_GroupidNull_any = 'categories2_GroupidNull_any',             // #42
    $categories2_GroupidNull_all   = 'categories2_GroupidNull_all',           // #44
    $categories2_Groupid_single   = 'categories2_Groupid_single',     // #46
    $categories2_Groupid_all   = 'categories2_Groupid_all',           // #49

    $categories2_TypeOfficial_no   = 'categories2_TypeOfficial_no',                     // #100
    $categories2_TypeOfficial_single     = 'categories2_TypeOfficial_single',           // #101
    $categories2_TypeOfficial_any   = 'categories2_TypeOfficial_any',                   // #102
    $categories2_TypeOfficial_all     = 'categories2_TypeOfficial_all',                 // #104
    $categories2_TypeCategory_no = 'categories2_TypeCategory_no',             // #105
    $categories2_TypeCategory_single   = 'categories2_TypeCategory_single',   // #106
    $categories2_TypeCategory_any = 'categories2_TypeCategory_any',           // #107
    $categories2_TypeCategory_all   = 'categories2_TypeCategory_all',         // #109
    $categories2_TypeAlbum_no  = 'categories2_TypeAlbum_no',                  // #110
    $categories2_TypeAlbum_single    = 'categories2_TypeAlbum_single',        // #111
    $categories2_TypeAlbum_any  = 'categories2_TypeAlbum_any',                // #112
    $categories2_TypeAlbum_all    = 'categories2_TypeAlbum_all',              // #114
    $categories2_TypeGuided_no    = 'categories2_TypeGuided_no',                      // #115
    $categories2_TypeGuided_single      = 'categories2_TypeGuided_single',            // #116
    $categories2_TypeGuided_any    = 'categories2_TypeGuided_any',                    // #117
    $categories2_TypeGuided_all      = 'categories2_TypeGuided_all';                  // #119
  protected function validate_categories(Collection $categories, Collection $keys): ?GResponse
  {
    // 1
    $vid = 2;
    if (!validtable($keys, 'categories' . $vid)) {
      return null;
    }

    // 2
    // 2.1 AdminuidMe 10-14
    // 10:no
    $gres = valid_key(10, self::$categories2_AdminuidMe_no, Category::fulltableid(), $categories, $keys, $vid, function (Collection $categories) {
      return $categories->every(function (Category $category) {
        return $category->adminuid != Auth::id();
      });
    }, '类别管理员中没有我！', '类别管理员并非没有我！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11:single
    $gres = valid_key(11, self::$categories2_AdminuidMe_single, Category::fulltableid(), $categories, $keys, $vid, function (Collection $categories) {
      return $categories->sum(function (Category $category) {
        return $category->adminuid == Auth::id() ? 1 : 0;
      }) == 1;
    }, '类别管理员是我的有1个！', '类别管理员是我的并非有1个！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 12:any
    $gres = valid_key(12, self::$categories2_AdminuidMe_any, Category::fulltableid(), $categories, $keys, $vid, function (Collection $categories) {
      return $categories->contains(function (Category $category) {
        return $category->adminuid == Auth::id();
      });
    }, '类别管理员有我！', '类别管理员并非有我！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 14:all
    $gres = valid_key(14, self::$categories2_AdminuidMe_all, Category::fulltableid(), $categories, $keys, $vid, function (Collection $categories) {
      return $categories->every(function (Category $category) {
        return $category->adminuid == Auth::id();
      });
    }, '所有类别管理员都是我！', '并非所有类别管理员都是我！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.2 Adminuid 16-19
    // 16:single
    $gres = valid_key(16, self::$categories2_Adminuid_single, Category::fulltableid(), $categories, $keys, $vid, function (Collection $categories) {
      return $categories->pluck('adminuid')->unique()->count() == 1;
    }, '所有类别管理员都是同一个！', '所有类别管理员并非都是同一个！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    $AdminuidSingle = $keys->contains(self::$categories2_Adminuid_single) && $gres->issuccess();
    // 19:all
    $gres = valid_key(19, self::$categories2_Adminuid_all, Category::fulltableid(), $categories, $keys, $vid, function (Collection $categories) {
      return $categories->pluck('adminuid')->unique()->count() == $categories->count();
    }, '所有类别管理员不同！', '所有类别管理员并非不同！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.2 IsenableY/N 20-29
    // 2.2.1 IsenableY 20-24
    // 20:no
    $gres = valid_key(20, self::$categories2_IsenableY_no, Category::fulltableid(), $categories, $keys, $vid, function (Collection $categories) {
      return $categories->every(function (Category $category) {
        return $category->isenable != 'y';
      });
    }, '所有文章都不是已启用！', '并非所有文章都不是已启用！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 21:single
    $gres = valid_key(21, self::$categories2_IsenableY_single, Category::fulltableid(), $categories, $keys, $vid, function (Collection $categories) {
      return $categories->sum(function (Category $category) {
        return $category->isenable == 'y' ? 1 : 0;
      }) == 1;
    }, '有1个已启用的文章！', '并非有1个已启用的文章！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 22:any
    $gres = valid_key(22, self::$categories2_IsenableY_any, Category::fulltableid(), $categories, $keys, $vid, function (Collection $categories) {
      return $categories->contains(function (Category $category) {
        return $category->isenable == 'y';
      });
    }, '存在已启用的文章！', '已启用的文章并不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 24:all
    $gres = valid_key(24, self::$categories2_IsenableY_all, Category::fulltableid(), $categories, $keys, $vid, function (Collection $categories) {
      return $categories->every(function (Category $category) {
        return $category->isenable == 'y';
      });
    }, '所有文章都已启用！', '并非所有文章都已启用！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.2.2 IsenableN 25-29
    // 25:no
    $gres = valid_key(25, self::$categories2_IsenableN_no, Category::fulltableid(), $categories, $keys, $vid, function (Collection $categories) {
      return $categories->every(function (Category $category) {
        return $category->isenable != 'n';
      });
    }, '所有文章都不是未启用！', '并非所有文章都不是未启用！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 26:single
    $gres = valid_key(26, self::$categories2_IsenableN_single, Category::fulltableid(), $categories, $keys, $vid, function (Collection $categories) {
      return $categories->sum(function (Category $category) {
        return $category->isenable == 'n' ? 1 : 0;
      }) == 1;
    }, '有1个未启用的文章！', '并非有1个未启用的文章！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 27:any
    $gres = valid_key(27, self::$categories2_IsenableN_any, Category::fulltableid(), $categories, $keys, $vid, function (Collection $categories) {
      return $categories->contains(function (Category $category) {
        return $category->isenable == 'n';
      });
    }, '存在未启用的文章！', '未启用的文章并不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 29:all
    $gres = valid_key(29, self::$categories2_IsenableN_all, Category::fulltableid(), $categories, $keys, $vid, function (Collection $categories) {
      return $categories->every(function (Category $category) {
        return $category->isenable == 'n';
      });
    }, '所有文章都未启用！', '并非所有文章都未启用！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.3 FidNull 30-34
    // 30:no
    $gres = valid_key(30, self::$categories2_FidNull_no, Category::fulltableid(), $categories, $keys, $vid, function (Collection $categories) {
      return $categories->every(function (Category $category) {
        return $category->fid != null;
      });
    }, '父类别都非空！', '父类别并非都非空！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    $FidNull_no = $keys->contains(self::$categories2_FidNull_no) && $gres->issuccess();
    // 31:single
    $gres = valid_key(31, self::$categories2_FidNull_single, Category::fulltableid(), $categories, $keys, $vid, function (Collection $categories) {
      return $categories->sum(function (Category $category) {
        return $category->fid == null ? 1 : 0;
      }) == 1;
    }, '父类别是空的有1个！', '父类别是空的并非有1个！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 32:any
    $gres = valid_key(32, self::$categories2_FidNull_any, Category::fulltableid(), $categories, $keys, $vid, function (Collection $categories) {
      return $categories->contains(function (Category $category) {
        return $category->fid == null;
      });
    }, '父类别存在为空！', '父类别并非存在为空！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 34:all
    $gres = valid_key(34, self::$categories2_FidNull_all, Category::fulltableid(), $categories, $keys, $vid, function (Collection $categories) {
      return $categories->every(function (Category $category) {
        return $category->fid == null;
      });
    }, '所有父类别全部为空！', '并非所有父类别全部为空！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.4 Fid 36-39
    // 36:single
    $gres = valid_key(36, self::$categories2_Fid_single, Category::fulltableid(), $categories, $keys, $vid, function (Collection $categories) {
      return $categories->pluck('fid')->unique()->count() == 1;
    }, '所有父类别是同一个！', '所有父类别并非是同一个！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    $FidSingle = $keys->contains(self::$categories2_Fid_single) && $gres->issuccess();
    // 39:all
    $gres = valid_key(39, self::$categories2_Fid_all, Category::fulltableid(), $categories, $keys, $vid, function (Collection $categories) {
      return $categories->pluck('fid')->unique()->count() == $categories->count();
    }, '所有父类别不同！', '所有父类别并非不同！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());


    // 2.5 GroupidNull 40-44
    // 40:no
    $gres = valid_key(40, self::$categories2_GroupidNull_no, Category::fulltableid(), $categories, $keys, $vid, function (Collection $categories) {
      return $categories->every(function (Category $category) {
        return $category->groupid != null;
      });
    }, '类别群体都非空！', '类别群体并非都非空！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    $GroupidNull_no = $keys->contains(self::$categories2_GroupidNull_no) && $gres->issuccess();
    // 41:single
    $gres = valid_key(41, self::$categories2_GroupidNull_single, Category::fulltableid(), $categories, $keys, $vid, function (Collection $categories) {
      return $categories->sum(function (Category $category) {
        return $category->groupid == null ? 1 : 0;
      }) == 1;
    }, '类别群体是空的有1个！', '类别群体是空的并非有1个！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 42:any
    $gres = valid_key(42, self::$categories2_GroupidNull_any, Category::fulltableid(), $categories, $keys, $vid, function (Collection $categories) {
      return $categories->contains(function (Category $category) {
        return $category->groupid == null;
      });
    }, '类别群体存在为空！', '类别群体并非存在为空！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 44:all
    $gres = valid_key(44, self::$categories2_GroupidNull_all, Category::fulltableid(), $categories, $keys, $vid, function (Collection $categories) {
      return $categories->every(function (Category $category) {
        return $category->groupid == null;
      });
    }, '所有类别群体全部为空！', '并非所有类别群体全部为空！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.6 Groupid 46-49
    // 46:single
    $gres = valid_key(46, self::$categories2_Groupid_single, Category::fulltableid(), $categories, $keys, $vid, function (Collection $categories) {
      return $categories->pluck('groupid')->unique()->count() == 1;
    }, '所有类别群体是同一个！', '所有类别群体并非是同一个！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    $GroupidSingle = $keys->contains(self::$categories2_Groupid_single) && $gres->issuccess();
    // 49:all
    $gres = valid_key(49, self::$categories2_Groupid_all, Category::fulltableid(), $categories, $keys, $vid, function (Collection $categories) {
      return $categories->pluck('groupid')->unique()->count() == $categories->count();
    }, '所有类别群体不同！', '所有类别群体并非不同！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.2 Type 100-119
    // 2.7.1 TypeOfficial 100-104
    // 100:no
    $gres = valid_key(100, self::$categories2_TypeOfficial_no, Category::fulltableid(), $categories, $keys, $vid, function (Collection $categories) {
      return $categories->every(function (Category $category) {
        return $category->category != 'official';
      });
    }, '所有类别都不是官方！', '并非所有类别都不是官方！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 101:single
    $gres = valid_key(101, self::$categories2_TypeOfficial_single, Category::fulltableid(), $categories, $keys, $vid, function (Collection $categories) {
      return $categories->sum(function (Category $category) {
        return $category->category == 'official' ? 1 : 0;
      }) == 1;
    }, '类别有1个是官方！', '并非类别有1个是官方！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 102:any
    $gres = valid_key(102, self::$categories2_TypeOfficial_any, Category::fulltableid(), $categories, $keys, $vid, function (Collection $categories) {
      return $categories->contains(function (Category $category) {
        return $category->category == 'official';
      });
    }, '类别中有官方！', '类别中并非有官方！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 104:all
    $gres = valid_key(104, self::$categories2_TypeOfficial_all, Category::fulltableid(), $categories, $keys, $vid, function (Collection $categories) {
      return $categories->every(function (Category $category) {
        return $category->category == 'official';
      });
    }, '所有类别都是官方！', '并非所有类别都是官方！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.7.2 TypeCategory 105-109
    // 105:no
    $gres = valid_key(105, self::$categories2_TypeCategory_no, Category::fulltableid(), $categories, $keys, $vid, function (Collection $categories) {
      return $categories->every(function (Category $category) {
        return $category->category != 'category';
      });
    }, '所有类别都不是类别！', '并非所有类别都不是类别！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 106:single
    $gres = valid_key(106, self::$categories2_TypeCategory_single, Category::fulltableid(), $categories, $keys, $vid, function (Collection $categories) {
      return $categories->sum(function (Category $category) {
        return $category->category == 'category' ? 1 : 0;
      }) == 1;
    }, '类别有1个是类别！', '并非类别有1个是类别！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 107:any
    $gres = valid_key(107, self::$categories2_TypeCategory_any, Category::fulltableid(), $categories, $keys, $vid, function (Collection $categories) {
      return $categories->contains(function (Category $category) {
        return $category->category == 'category';
      });
    }, '类别中有类别！', '类别中并非有类别！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 109:all
    $gres = valid_key(109, self::$categories2_TypeCategory_all, Category::fulltableid(), $categories, $keys, $vid, function (Collection $categories) {
      return $categories->every(function (Category $category) {
        return $category->category == 'category';
      });
    }, '所有类别都是类别！', '并非所有类别都是类别！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.7.3 TypeAlbum 110-114
    // 110:no
    $gres = valid_key(110, self::$categories2_TypeAlbum_no, Category::fulltableid(), $categories, $keys, $vid, function (Collection $categories) {
      return $categories->every(function (Category $category) {
        return $category->category != 'album';
      });
    }, '所有类别都不是文集！', '并非所有类别都不是文集！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 111:single
    $gres = valid_key(111, self::$categories2_TypeAlbum_single, Category::fulltableid(), $categories, $keys, $vid, function (Collection $categories) {
      return $categories->sum(function (Category $category) {
        return $category->category == 'album' ? 1 : 0;
      }) == 1;
    }, '类别有1个是文集！', '并非类别有1个是文集！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 112:any
    $gres = valid_key(112, self::$categories2_TypeAlbum_any, Category::fulltableid(), $categories, $keys, $vid, function (Collection $categories) {
      return $categories->contains(function (Category $category) {
        return $category->category == 'album';
      });
    }, '类别中有文集！', '类别中并非有文集！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 114:all
    $gres = valid_key(114, self::$categories2_TypeAlbum_all, Category::fulltableid(), $categories, $keys, $vid, function (Collection $categories) {
      return $categories->every(function (Category $category) {
        return $category->category == 'album';
      });
    }, '所有类别都是文集！', '并非所有类别都是文集！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 2.12.4 TypeGuided 115-119
    // 115:no
    $gres = valid_key(115, self::$categories2_TypeGuided_no, Category::fulltableid(), $categories, $keys, $vid, function (Collection $categories) {
      return $categories->every(function (Category $category) {
        return $category->category != 'guided';
      });
    }, '所有类别都不是约稿！', '并非所有类别都不是约稿！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 116:single
    $gres = valid_key(116, self::$categories2_TypeGuided_single, Category::fulltableid(), $categories, $keys, $vid, function (Collection $categories) {
      return $categories->sum(function (Category $category) {
        return $category->category == 'guided' ? 1 : 0;
      }) == 1;
    }, '类别有1个是约稿！', '并非类别有1个是约稿！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 117:any
    $gres = valid_key(117, self::$categories2_TypeGuided_any, Category::fulltableid(), $categories, $keys, $vid, function (Collection $categories) {
      return $categories->contains(function (Category $category) {
        return $category->category == 'guided';
      });
    }, '类别中有约稿！', '类别中并非有约稿！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 119:all
    $gres = valid_key(119, self::$categories2_TypeGuided_all, Category::fulltableid(), $categories, $keys, $vid, function (Collection $categories) {
      return $categories->every(function (Category $category) {
        return $category->category == 'guided';
      });
    }, '所有类别都是约稿！', '并非所有类别都是约稿！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${'categories' . $vid . '_default'});
    if (validtable($keys, 'categories' . $vid)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4
    // 101.11.userById
    if ($AdminuidSingle) {
      $gres_userByAdminuid = $this->validate_userById($categories->first()->adminuid, $keys);
      if ($gres_userByAdminuid && !$gres_userByAdminuid->issuccess()) {
        return $gres_userByAdminuid;
      }
    }

    // 202.11.groupById
    if ($GroupidSingle && $GroupidNull_no) {
      $gres_groupById = $this->validate_groupById($categories->first()->groupid, $keys);
      if ($gres_groupById && !$gres_groupById->issuccess()) {
        return $gres_groupById;
      }
    }

    // 901.11.categoriesByFid
    if ($FidSingle && $FidNull_no) {
      $gres_categoriesByFid = $this->validate_categoriesByFid($categories->first()->fid, $keys);
      if ($gres_categoriesByFid && !$gres_categoriesByFid->issuccess()) {
        return $gres_categoriesByFid;
      }
    }

    // 5
    return $this->respond_success(0, '多个类别验证成功！');
  }
}
