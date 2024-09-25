<?php

namespace App\Http\Controllers\Traits\Catcomment;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Catcomment;
use GResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Collection;

trait Trait_validate_ByGroupid
{
    use Trait_common;
    abstract protected function validate_catcomments(Collection $catcomments, Collection $keys): ?GResponse;
    static
        $catcomments24_default = 'catcomments24_default',
        $catcomments24_no     = 'catcomments24_no',     // #010
        $catcomments24_single = 'catcomments24_single', // #011
        $catcomments24_any    = 'catcomments24_any';    // #012
    protected function validate_catcommentsByGroupid(int $groupid, Collection $keys): ?Response
    {
        // 1
        $vid = 24;
        $taggedtable = 'catcomments' . $vid;
        if (!validtable($keys, $taggedtable)) {
            return null;
        }

        // 2
        $catcomments = Catcomment::where('groupid', $groupid)->get();
        // 10:no
        $gres = valid_key(10, self::$catcomments24_no, Catcomment::fulltableid(), $catcomments, $keys, $vid, function (Collection $catcomments) {
            return $catcomments->isEmpty();
        }, '类别评论不存在！', '类别评论并非不存在！');
        if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
        // 11:single
        $gres = valid_key(11, self::$catcomments24_single, Catcomment::fulltableid(), $catcomments, $keys, $vid, function (Collection $catcomments) {
            return $catcomments->count() == 1;
        }, '类别评论存在1个！', '类别评论并非存在1个！');
        if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
        // 12:any
        $gres = valid_key(12, self::$catcomments24_any, Catcomment::fulltableid(), $catcomments, $keys, $vid, function (Collection $catcomments) {
            return $catcomments->isNotEmpty();
        }, '类别评论存在！', '类别评论并不存在！');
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
        return $this->respond_success(0, '根据类别编号验证多个类别评论成功！');
    }
}
