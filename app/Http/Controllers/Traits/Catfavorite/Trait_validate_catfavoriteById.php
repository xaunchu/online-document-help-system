<?php

namespace App\Http\Controllers\Traits\Catfavorite;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Catfavorite;
use GResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Collection;

trait Trait_validate_catfavoriteById
{
    use Trait_common;
    abstract protected function validate_catfavorite(Catfavorite $catfavorite, Collection $keys): ?GResponse;
    static
        $catfavorites11_default = 'catfavorites11_default',
        $catfavorites11_nonexistent = 'catfavorites11_nonexistent', // #010
        $catfavorites11_existent    = 'catfavorites11_existent';    // #011
    protected function validate_catfavoriteById(int $catfavoriteid, Collection $keys): ?Response
    {
        $vid = 11;
        $taggedtable = Catfavorite::table . $vid;
        // 1
        if (!validtable($keys, $taggedtable)) {
            return null;
        }

        // 2
        $catfavorite = Catfavorite::find($catfavoriteid);
        // 10:nonexistent
        $gres = valid_key(10, self::$catfavorites11_nonexistent, Catfavorite::fulltableid(), $catfavorite, $keys, $vid, function (Catfavorite $catfavorite) {
            return empty($catfavorite);
        }, '类别收藏不存在！', '类别收藏并非不存在！');
        if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
        // 11:existent
        $gres = valid_key(11, self::$catfavorites11_existent, Catfavorite::fulltableid(), $catfavorite, $keys, $vid, function (Catfavorite $catfavorite) {
            return !empty($catfavorite);
        }, '类别收藏存在！', '类别收藏并不存在！');
        if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

        // 3
        rmcolval($keys, self::${$taggedtable . '_default'});
        if (validtable($keys, $taggedtable)) {
            klog(__FILE__, __LINE__, '存在未完成的验证！');
        }

        // 4
        if ($catfavorite) {
            $gres_catfavorite = $this->validate_catfavorite($catfavorite, $keys);
            if ($gres_catfavorite && !$gres_catfavorite->issuccess()) {
                return $gres_catfavorite;
            }
        }

        // 5
        return $this->respond_success(0, '根据类别收藏编号获取单个类别收藏验证成功');
    }
}
