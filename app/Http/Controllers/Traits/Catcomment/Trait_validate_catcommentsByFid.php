<?php

namespace App\Http\Controllers\Traits\Catcomment;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Catcomment;
use GResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Collection;

trait Trait_validate_catcommentsByFid
{
    use Trait_common;
    abstract protected function validate_catcomments(Collection $catcomments, Collection $keys): ?GResponse;
    static
        $catcomments22_default = 'catcomments22_default',
        $catcomments22_no     = 'catcomments22_no',     // #010
        $catcomments22_single = 'catcomments22_single', // #011
        $catcomments22_any    = 'catcomments22_any';    // #012
    protected function validate_catcommentsByFid(int $fid, Collection $keys): ?Response
    {
        // 1
        $vid = 22;
        $taggedtable = 'catcomments' . $vid;
        if (!validtable($keys, $taggedtable)) {
            return null;
        }

        // 2
        $catcomments = Catcomment::where('fid', $fid)->get();
        // 10:no
        $gres = valid_key(10, self::$catcomments22_no, Catcomment::fulltableid(), $catcomments, $keys, $vid, function (Collection $catcomments) {
            return $catcomments->isEmpty();
        }, '类别评论不存在！', '类别评论并非不存在！');
        if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
        // 11:single
        $gres = valid_key(11, self::$catcomments22_single, Catcomment::fulltableid(), $catcomments, $keys, $vid, function (Collection $catcomments) {
            return $catcomments->count() == 1;
        }, '类别评论存在1个！', '类别评论并非存在1个！');
        if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
        // 12:any
        $gres = valid_key(12, self::$catcomments22_any, Catcomment::fulltableid(), $catcomments, $keys, $vid, function (Collection $catcomments) {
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
        return $this->respond_success(0, '根据父类别评论编号验证多个类别评论成功！');
    }
}
