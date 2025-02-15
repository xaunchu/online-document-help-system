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

trait Trait_validate_tagById
{
  use Trait_common;
  abstract protected function validate_tag(Tag $tag, Collection $keys): ?GResponse;
  static
    $tags11_default = 'tags11_default',
    $tags11_nonexistent = 'tags11_nonexistent', // #010
    $tags11_existent    = 'tags11_existent';    // #011
  protected function validate_tagById(int $tagid, Collection $keys): ?GResponse
  {
    $vid = 11;
    $taggedtable = Tag::table . $vid;
    // 1
    if (!validtable($keys, $taggedtable)) {
      return null;
    }

    // 2
    $tag = Tag::find($tagid);
    // 10:nonexistent
    $gres = valid_key(10, self::$tags11_nonexistent, Tag::fulltableid(), $tag, $keys, $vid, function (Tag $tag) {
      return empty($tag);
    }, '单位不存在！', '单位并非不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11:existent
    $gres = valid_key(11, self::$tags11_existent, Tag::fulltableid(), $tag, $keys, $vid, function (Tag $tag) {
      return !empty($tag);
    }, '单位存在！', '单位并不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${$taggedtable . '_default'});
    if (validtable($keys, $taggedtable)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4
    if ($tag) {
      $gres_tag = $this->validate_tag($tag, $keys);
      if ($gres_tag && !$gres_tag->issuccess()) {
        return $gres_tag;
      }
    }

    // 5
    return $this->respond_success(0, '根据单位编号获取单个单位验证成功');
  }
}
