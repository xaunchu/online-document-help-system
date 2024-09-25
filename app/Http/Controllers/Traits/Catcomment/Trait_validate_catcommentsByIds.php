<?php

namespace App\Http\Controllers\Traits\Catcomment;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Catcomment;
use GResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Collection;

trait Trait_validate_catcommentsByIds
{
    use Trait_common;
    abstract protected function validate_catcomments(Collection $catcomments, Collection $keys): ?GResponse;
    static
        $catcomments21_default = 'catcomments21_default',
        $catcomments21_no     = 'catcomments21_no',     // #010
        $catcomments21_single = 'catcomments21_single', // #011
        $catcomments21_any    = 'catcomments21_any',    // #012
        $catcomments21_all    = 'catcomments21_all';    // #014
    protected function validate_catcommentsByIds(array $catcommentids, Collection $keys): ?Response
    {
        // 1
        $vid = 21;
        $taggedtable = 'catcomments' . $vid;
        if (!validtable($keys, $taggedtable)) {
            return null;
        }

        // 2
        $catcomments = Catcomment::find($catcommentids);
        // 10:no
        $gres = valid_key(10, self::$catcomments21_no, Catcomment::fulltableid(), $catcomments, $keys, $vid, function (Collection $catcomments) {
            return $catcomments->isEmpty();
        }, '类别评论不存在！', '类别评论并非不存在！');
        if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
        // 11:single
        $gres = valid_key(11, self::$catcomments21_single, Catcomment::fulltableid(), $catcomments, $keys, $vid, function (Collection $catcomments) {
            return $catcomments->count() == 1;
        }, '类别评论存在1个！', '类别评论并非存在1个！');
        if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
        // 12:any
        $gres = valid_key(12, self::$catcomments21_any, Catcomment::fulltableid(), $catcomments, $keys, $vid, function (Collection $catcomments) {
            return $catcomments->isNotEmpty();
        }, '类别评论存在！', '类别评论并不存在！');
        if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
        // 14:all
        $gres = valid_key(14, self::$catcomments21_all, Catcomment::fulltableid(), $catcomments, $keys, $vid, function (Collection $catcomments) use ($catcommentids) {
            return $catcomments->count() == count($catcommentids);
        }, '类别评论都存在！', '类别评论并非都存在！');
        if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

        // 3
        rmcolval($keys, self::${$taggedtable . '_default'});
        if (validtable($keys, $taggedtable)) {
            klog(__FILE__, __LINE__, '存在未完成的验证！');
        }

        // 4
        if ($catcomments->isNotEmpty()) {
            $gres_catcomments = $this->validate_catcomments($catcomments, $keys);
            if ($gres_catcomments && !$gres_catcomments->issuccess()) {
                return $gres_catcomments;
            }
        }

        // 5
        return $this->respond_success(0, '根据多个类别评论编号验证多个类别评论成功！');
    }
}
