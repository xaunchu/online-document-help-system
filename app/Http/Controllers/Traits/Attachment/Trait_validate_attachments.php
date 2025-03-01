<?php

namespace App\Http\Controllers\Traits\Attachment;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Attachment;
use GResponse;
use Illuminate\Support\Collection;

trait Trait_validate_attachments
{
  use Trait_common;
  abstract protected function validate_articleById(int $articleid, Collection $keys): ?GResponse;
  static
    $attachments2_default = 'attachments2_default',
    $attachments2_Articleid_single   = 'attachments2_Articleid_single',     // # 31
    $attachments2_Articleid_all   = 'attachments2_Articleid_all';           // # 34
  protected function validate_attachments(Collection $attachments, Collection $keys): ?GResponse
  {
    // 1
    $vid = 2;
    if (!validtable($keys, 'attachments' . $vid)) {
      return null;
    }

    // 2
    // 2.1 Articleid 30-34
    // 31:single
    $present_Articleid_single = $keys->contains(self::$attachments2_Articleid_single);
    $gres = valid_key(31, self::$attachments2_Articleid_single, Attachment::fulltableid(), $attachments, $keys, $vid, function (Collection $attachments) {
      return $attachments->pluck('articleid')->unique()->count() == 1;
    }, '所有附件所在文章都是同一个！', '所有附件所在文章并非都是同一个！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    $Articleid_single = $present_Articleid_single && $gres->issuccess();
    // 34:all
    $gres = valid_key(34, self::$attachments2_Articleid_all, Attachment::fulltableid(), $attachments, $keys, $vid, function (Collection $attachments) {
      return $attachments->pluck('articleid')->unique()->count() == $attachments->count();
    }, '所有附件所在文章不同！', '所有附件所在文章并非不同！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${'attachments' . $vid . '_default'});
    if (validtable($keys, 'attachments' . $vid)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4
    // 902.11.articleById
    if ($Articleid_single) {
      $gres_articleById = $this->validate_articleById($attachments->first()->articleid, $keys);
      if ($gres_articleById && !$gres_articleById->issuccess()) {
        return $gres_articleById;
      }
    }

    // 5
    return $this->respond_success(0, '多个文章验证成功！');
  }
}
