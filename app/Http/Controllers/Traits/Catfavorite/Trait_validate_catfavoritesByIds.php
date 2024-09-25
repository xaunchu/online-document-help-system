<?php

namespace App\Http\Controllers\Traits\Catfavorite;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Catfavorite;
use GResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Collection;

trait Trait_validate_catfavoritesByIds
{
    use Trait_common;
    abstract protected function validate_catfavorites(Collection $catfavorites, Collection $keys): ?GResponse;
    static
        $catfavorites21_default = 'catfavorites21_default',
        $catfavorites21_no     = 'catfavorites21_no',     // #010
        $catfavorites21_single = 'catfavorites21_single', // #011
        $catfavorites21_any    = 'catfavorites21_any',    // #012
        $catfavorites21_all    = 'catfavorites21_all';    // #014
    protected function validate_catfavoritesByIds(array $catfavoriteids, Collection $keys): ?Response
    {
        // 1
        $vid = 21;
        $taggedtable = 'catfavorites' . $vid;
        if (!validtable($keys, $taggedtable)) {
            return null;
        }

        // 2
        $catfavorites = Catfavorite::find($catfavoriteids);
        // 10:no
        $gres = valid_key(10, self::$catfavorites21_no, Catfavorite::fulltableid(), $catfavorites, $keys, $vid, function (Collection $catfavorites) {
            return $catfavorites->isEmpty();
        }, '类别收藏不存在！', '类别收藏并非不存在！');
        if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
        // 11:single
        $gres = valid_key(11, self::$catfavorites21_single, Catfavorite::fulltableid(), $catfavorites, $keys, $vid, function (Collection $catfavorites) {
            return $catfavorites->count() == 1;
        }, '类别收藏存在1个！', '类别收藏并非存在1个！');
        if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
        // 12:any
        $gres = valid_key(12, self::$catfavorites21_any, Catfavorite::fulltableid(), $catfavorites, $keys, $vid, function (Collection $catfavorites) {
            return $catfavorites->isNotEmpty();
        }, '类别收藏存在！', '类别收藏并不存在！');
        if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
        // 14:all
        $gres = valid_key(14, self::$catfavorites21_all, Catfavorite::fulltableid(), $catfavorites, $keys, $vid, function (Collection $catfavorites) use ($catfavoriteids) {
            return $catfavorites->count() == count($catfavoriteids);
        }, '类别收藏都存在！', '类别收藏并非都存在！');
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
        return $this->respond_success(0, '根据多个类别收藏编号验证多个类别收藏成功！');
    }
}
