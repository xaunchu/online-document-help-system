<?php

namespace App\Http\Controllers\Traits\Catclick;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Catclick;
use GResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Collection;

trait Trait_validate_catclickById
{
    use Trait_common;
    abstract protected function validate_catclick(Catclick $catclick, Collection $keys): ?GResponse;
    static
        $catclicks11_default = 'catclicks11_default',
        $catclicks11_nonexistent = 'catclicks11_nonexistent', // #010
        $catclicks11_existent    = 'catclicks11_existent';    // #011
    protected function validate_catclickById(int $catclickid, Collection $keys): ?Response
    {
        $vid = 11;
        $taggedtable = Catclick::table . $vid;
        // 1
        if (!validtable($keys, $taggedtable)) {
            return null;
        }

        // 2
        $catclick = Catclick::find($catclickid);
        // 10:nonexistent
        $gres = valid_key(10, self::$catclicks11_nonexistent, Catclick::fulltableid(), $catclick, $keys, $vid, function (Catclick $catclick) {
            return empty($catclick);
        }, '类别点击不存在！', '类别点击并非不存在！');
        if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
        // 11:existent
        $gres = valid_key(11, self::$catclicks11_existent, Catclick::fulltableid(), $catclick, $keys, $vid, function (Catclick $catclick) {
            return !empty($catclick);
        }, '类别点击存在！', '类别点击并不存在！');
        if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

        // 3
        rmcolval($keys, self::${$taggedtable . '_default'});
        if (validtable($keys, $taggedtable)) {
            klog(__FILE__, __LINE__, '存在未完成的验证！');
        }

        // 4
        if ($catclick) {
            $gres_catclick = $this->validate_catclick($catclick, $keys);
            if ($gres_catclick && !$gres_catclick->issuccess()) {
                return $gres_catclick;
            }
        }

        // 5
        return $this->respond_success(0, '根据类别点击编号获取单个类别点击记录验证成功');
    }
}
