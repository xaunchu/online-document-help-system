<?php

namespace App\Http\Controllers\Traits\Catlike;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Catlike;
use GResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Collection;

trait Trait_validate_catlikesByIds
{
    use Trait_common;
    abstract protected function validate_catlikes(Collection $catlikes, Collection $keys): ?GResponse;
    static
        $catlikes21_default = 'catlikes21_default',
        $catlikes21_no     = 'catlikes21_no',     // #010
        $catlikes21_single = 'catlikes21_single', // #011
        $catlikes21_any    = 'catlikes21_any',    // #012
        $catlikes21_all    = 'catlikes21_all';    // #014
    protected function validate_catlikesByIds(array $catlikeids, Collection $keys): ?Response
    {
        // 1
        $vid = 21;
        $taggedtable = 'catlikes' . $vid;
        if (!validtable($keys, $taggedtable)) {
            return null;
        }

        // 2
        $catlikes = Catlike::find($catlikeids);
        // 10:no
        $gres = valid_key(10, self::$catlikes21_no, Catlike::fulltableid(), $catlikes, $keys, $vid, function (Collection $catlikes) {
            return $catlikes->isEmpty();
        }, '类别点赞不存在！', '类别点赞并非不存在！');
        if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
        // 11:single
        $gres = valid_key(11, self::$catlikes21_single, Catlike::fulltableid(), $catlikes, $keys, $vid, function (Collection $catlikes) {
            return $catlikes->count() == 1;
        }, '类别点赞存在1个！', '类别点赞并非存在1个！');
        if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
        // 12:any
        $gres = valid_key(12, self::$catlikes21_any, Catlike::fulltableid(), $catlikes, $keys, $vid, function (Collection $catlikes) {
            return $catlikes->isNotEmpty();
        }, '类别点赞存在！', '类别点赞并不存在！');
        if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
        // 14:all
        $gres = valid_key(14, self::$catlikes21_all, Catlike::fulltableid(), $catlikes, $keys, $vid, function (Collection $catlikes) use ($catlikeids) {
            return $catlikes->count() == count($catlikeids);
        }, '类别点赞都存在！', '类别点赞并非都存在！');
        if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

        // 3
        rmcolval($keys, self::${$taggedtable . '_default'});
        if (validtable($keys, $taggedtable)) {
            klog(__FILE__, __LINE__, '存在未完成的验证！');
        }

        // 4
        if ($catlikes->isNotEmpty()) {
            $gres_catlikes = $this->validate_catlikes($catlikes, $keys);
            if ($gres_catlikes && !$gres_catlikes->issuccess()) {
                return $gres_catlikes;
            }
        }

        // 5
        return $this->respond_success(0, '根据多个类别点赞编号验证多个类别点赞成功！');
    }
}
