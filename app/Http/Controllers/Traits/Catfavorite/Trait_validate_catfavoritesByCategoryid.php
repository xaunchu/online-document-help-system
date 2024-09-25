<?php

namespace App\Http\Controllers\Traits\Catfavorite;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Catfavorite;
use GResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Collection;

trait Trait_validate_ByGroupid
{
    use Trait_common;
    abstract protected function validate_catfavorites(Collection $catfavorites, Collection $keys): ?GResponse;
    static
        $catfavorites24_default = 'catfavorites24_default',
        $catfavorites24_no     = 'catfavorites24_no',     // #010
        $catfavorites24_single = 'catfavorites24_single', // #011
        $catfavorites24_any    = 'catfavorites24_any';    // #012
    protected function validate_catfavoritesByGroupid(int $groupid, Collection $keys): ?Response
    {
        // 1
        $vid = 24;
        $taggedtable = 'catfavorites' . $vid;
        if (!validtable($keys, $taggedtable)) {
            return null;
        }

        // 2
        $catfavorites = Catfavorite::where('groupid', $groupid)->get();
        // 10:no
        $gres = valid_key(10, self::$catfavorites24_no, Catfavorite::fulltableid(), $catfavorites, $keys, $vid, function (Collection $catfavorites) {
            return $catfavorites->isEmpty();
        }, '类别收藏不存在！', '类别收藏并非不存在！');
        if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
        // 11:single
        $gres = valid_key(11, self::$catfavorites24_single, Catfavorite::fulltableid(), $catfavorites, $keys, $vid, function (Collection $catfavorites) {
            return $catfavorites->count() == 1;
        }, '类别收藏存在1个！', '类别收藏并非存在1个！');
        if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
        // 12:any
        $gres = valid_key(12, self::$catfavorites24_any, Catfavorite::fulltableid(), $catfavorites, $keys, $vid, function (Collection $catfavorites) {
            return $catfavorites->isNotEmpty();
        }, '类别收藏存在！', '类别收藏并不存在！');
        if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

        // 3
        rmcolval($keys, self::${$taggedtable . '_default'});
        if (validtable($keys, $taggedtable)) {
            klog(__FILE__, __LINE__, '存在未完成的验证！');
        }

        // 4
        if ($catfavorites->isNotEmpty()) {
            $gres_catfavorites = $this->validate_catfavorites($catfavorites, $keys);
            if ($gres_catfavorites && !$gres_catfavorites->issuccess()) {
                return $gres_catfavorites;
            }
        }

        // 5
        return $this->respond_success(0, '根据类别编号验证多个类别收藏成功！');
    }
}
