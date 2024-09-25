<?php

namespace App\Http\Controllers\Traits\Catlike;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Catlike;
use GResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Collection;

trait Trait_validate_catlikeById
{
    use Trait_common;
    abstract protected function validate_catlike(Catlike $catlike, Collection $keys): ?GResponse;
    static
        $catlikes11_default = 'catlikes11_default',
        $catlikes11_nonexistent = 'catlikes11_nonexistent', // #010
        $catlikes11_existent    = 'catlikes11_existent';    // #011
    protected function validate_catlikeById(int $catlikeid, Collection $keys): ?Response
    {
        $vid = 11;
        $taggedtable = Catlike::table . $vid;
        // 1
        if (!validtable($keys, $taggedtable)) {
            return null;
        }

        // 2
        $catlike = Catlike::find($catlikeid);
        // 10:nonexistent
        $gres = valid_key(10, self::$catlikes11_nonexistent, Catlike::fulltableid(), $catlike, $keys, $vid, function (Catlike $catlike) {
            return empty($catlike);
        }, '类别点赞不存在！', '类别点赞并非不存在！');
        if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
        // 11:existent
        $gres = valid_key(11, self::$catlikes11_existent, Catlike::fulltableid(), $catlike, $keys, $vid, function (Catlike $catlike) {
            return !empty($catlike);
        }, '类别点赞存在！', '类别点赞并不存在！');
        if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

        // 3
        rmcolval($keys, self::${$taggedtable . '_default'});
        if (validtable($keys, $taggedtable)) {
            klog(__FILE__, __LINE__, '存在未完成的验证！');
        }

        // 4
        if ($catlike) {
            $gres_catlike = $this->validate_catlike($catlike, $keys);
            if ($gres_catlike && !$gres_catlike->issuccess()) {
                return $gres_catlike;
            }
        }

        // 5
        return $this->respond_success(0, '根据类别点赞编号获取单个类别点赞验证成功');
    }
}
