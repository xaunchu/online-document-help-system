<?php

namespace App\Http\Controllers\Traits\Attachment;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Attachment;
use GResponse;
use Illuminate\Support\Collection;

trait Trait_validate_attachmentsByArticleid
{
  use Trait_common;
  abstract protected function validate_attachments(Collection $attachments, Collection $keys): ?GResponse;
  static
    $attachments22_default = 'attachments22_default',
    $attachments22_no     = 'attachments22_no',     // #010
    $attachments22_single = 'attachments22_single', // #011
    $attachments22_any    = 'attachments22_any';    // #012
  protected function validate_attachmentsByArticleid(int $articleid, Collection $keys): ?GResponse
  {
    // 1
    $vid = 22;
    $taggedtable = 'attachments' . $vid;
    if (!validtable($keys, $taggedtable)) {
      return null;
    }

    // 2
    $attachments = Attachment::where('articleid', $articleid)->get();
    // 10:no
    $gres = valid_key(10, self::$attachments22_no, Attachment::fulltableid(), $attachments, $keys, $vid, function (Collection $attachments) {
      return $attachments->isEmpty();
    }, '附件不存在！', '附件并非不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11:single
    $gres = valid_key(11, self::$attachments22_single, Attachment::fulltableid(), $attachments, $keys, $vid, function (Collection $attachments) {
      return $attachments->count() == 1;
    }, '附件存在1个！', '附件并非存在1个！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 12:any
    $gres = valid_key(12, self::$attachments22_any, Attachment::fulltableid(), $attachments, $keys, $vid, function (Collection $attachments) {
      return $attachments->isNotEmpty();
    }, '附件存在！', '附件并不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${$taggedtable . '_default'});
    if (validtable($keys, $taggedtable)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4
    if ($attachments->isNotEmpty()) {
      $gres_attachments = $this->validate_attachments($attachments, $keys);
      if ($gres_attachments && !$gres_attachments->issuccess()) {
        return $gres_attachments;
      }
    }

    // 5
    return $this->respond_success(0, '根据文章编号验证多个附件成功！');
  }
}
