<?php

/**
 * 该文件由Xauth项目维护
 *
 * @version 20240827
 * @version 20231219
 * @version 20231212
 */

namespace App\Http\Controllers\Traits\Tag;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Tag;
use GResponse;
use Illuminate\Support\Collection;

trait Trait_validate_tagsByIds
{
  use Trait_common;
  abstract protected function validate_tags(Collection $tags, Collection $keys): ?GResponse;
  static
    $tags21_default = 'tags21_default',
    $tags21_no     = 'tags21_no',     // #010
    $tags21_single = 'tags21_single', // #011
    $tags21_any    = 'tags21_any',    // #012
    $tags21_all    = 'tags21_all';    // #014
  protected function validate_tagsByIds(array $tagids, Collection $keys): ?GResponse
  {
    $vid = 21;
    $taggedtable = Tag::table . $vid;
    // 1
    if (!validtable($keys, $taggedtable)) {
      return null;
    }

    // 2
    $tags = Tag::find($tagids);
    // 10:no
    $gres = valid_key(10, self::$tags21_no, Tag::fulltableid(), $tags, $keys, $vid, function (Collection $tags) {
      return $tags->isEmpty();
    }, '单位不存在！', '单位并非不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11:single
    $gres = valid_key(11, self::$tags21_single, Tag::fulltableid(), $tags, $keys, $vid, function (Collection $tags) {
      return $tags->count() == 1;
    }, '单位存在1个！', '单位并非存在1个！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 12:any
    $gres = valid_key(12, self::$tags21_any, Tag::fulltableid(), $tags, $keys, $vid, function (Collection $tags) {
      return $tags->isNotEmpty();
    }, '单位存在！', '单位并不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 14:all
    $gres = valid_key(14, self::$tags21_all, Tag::fulltableid(), $tags, $keys, $vid, function (Collection $tags) use ($tagids) {
      return $tags->count() == count($tagids);
    }, '单位都存在！', '单位并非都存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${$taggedtable . '_default'});
    if (validtable($keys, $taggedtable)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4
    if ($tags->isNotEmpty()) {
      $gres_tags = $this->validate_tags($tags, $keys);
      if ($gres_tags && !$gres_tags->issuccess()) {
        return $gres_tags;
      }
    }

    // 5
    return $this->respond_success(0, '根据多个单位编号验证多个单位成功！');
  }
}
