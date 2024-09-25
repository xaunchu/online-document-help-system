<?php

namespace App\Http\Controllers\Traits\Catclick;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Catclick;
use GResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Collection;

trait Trait_validate_ByGroupid
{
    use Trait_common;
    abstract protected function validate_catclicks(Collection $catclicks, Collection $keys): ?GResponse;
    static
        $catclicks24_default = 'catclicks24_default',
        $catclicks24_no     = 'catclicks24_no',     // #010
        $catclicks24_single = 'catclicks24_single', // #011
        $catclicks24_any    = 'catclicks24_any';    // #012
    protected function validate_catclicksByGroupid(int $groupid, Collection $keys): ?Response
    {
        // 1
        $vid = 24;
        $taggedtable = 'catclicks' . $vid;
        if (!validtable($keys, $taggedtable)) {
            return null;
        }

        // 2
        $catclicks = Catclick::where('groupid', $groupid)->get();
        // 10:no
        $gres = valid_key(10, self::$catclicks24_no, Catclick::fulltableid(), $catclicks, $keys, $vid, function (Collection $catclicks) {
            return $catclicks->isEmpty();
        }, '类别点击不存在！', '类别点击并非不存在！');
        if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
        // 11:single
        $gres = valid_key(11, self::$catclicks24_single, Catclick::fulltableid(), $catclicks, $keys, $vid, function (Collection $catclicks) {
            return $catclicks->count() == 1;
        }, '类别点击存在1个！', '类别点击并非存在1个！');
        if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
        // 12:any
        $gres = valid_key(12, self::$catclicks24_any, Catclick::fulltableid(), $catclicks, $keys, $vid, function (Collection $catclicks) {
            return $catclicks->isNotEmpty();
        }, '类别点击存在！', '类别点击并不存在！');
        if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

        // 3
        rmcolval($keys, self::${$taggedtable . '_default'});
        if (validtable($keys, $taggedtable)) {
            klog(__FILE__, __LINE__, '存在未完成的验证！');
        }

        // 4
        if ($catclicks->isNotEmpty()) {
            $gres_catclicks = $this->validate_catclicks($catclicks, $keys);
            if ($gres_catclicks && !$gres_catclicks->issuccess()) {
                return $gres_catclicks;
            }
        }

        // 5
        return $this->respond_success(0, '根据类别编号验证多个类别点击成功！');
    }
}
