<?php

namespace App\Http\Controllers\Traits\Catcomment;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Catcomment;
use GResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Collection;

trait Trait_validate_catcommentById
{
    use Trait_common;
    abstract protected function validate_catcomment(Catcomment $catcomment, Collection $keys): ?GResponse;
    static
        $catcomments11_default = 'catcomments11_default',
        $catcomments11_nonexistent = 'catcomments11_nonexistent', // #010
        $catcomments11_existent    = 'catcomments11_existent';    // #011
    protected function validate_catcommentById(int $catcommentid, Collection $keys): ?Response
    {
        $vid = 11;
        $taggedtable = Catcomment::table . $vid;
        // 1
        if (!validtable($keys, $taggedtable)) {
            return null;
        }

        // 2
        $catcomment = Catcomment::find($catcommentid);
        // 10:nonexistent
        $gres = valid_key(10, self::$catcomments11_nonexistent, Catcomment::fulltableid(), $catcomment, $keys, $vid, function (Catcomment $catcomment) {
            return empty($catcomment);
        }, '类别评论不存在！', '类别评论并非不存在！');
        if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
        // 11:existent
        $gres = valid_key(11, self::$catcomments11_existent, Catcomment::fulltableid(), $catcomment, $keys, $vid, function (Catcomment $catcomment) {
            return !empty($catcomment);
        }, '类别评论存在！', '类别评论并不存在！');
        if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

        // 3
        rmcolval($keys, self::${$taggedtable . '_default'});
        if (validtable($keys, $taggedtable)) {
            klog(__FILE__, __LINE__, '存在未完成的验证！');
        }

        // 4
        if ($catcomment) {
            $gres_catcomment = $this->validate_catcomment($catcomment, $keys);
            if ($gres_catcomment && !$gres_catcomment->issuccess()) {
                return $gres_catcomment;
            }
        }

        // 5
        return $this->respond_success(0, '根据类别评论编号获取单个类别评论验证成功');
    }
}
