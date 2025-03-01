<?php

namespace App\Http\Controllers\Traits\Attachment;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Attachment;
use GResponse;
use Illuminate\Support\Collection;

trait Trait_validate_attachmentsByIds
{
  use Trait_common;
  abstract protected function validate_attachments(Collection $attachments, Collection $keys): ?GResponse;
  static
    $attachments21_default = 'attachments21_default',
    $attachments21_no     = 'attachments21_no',     // #010
    $attachments21_single = 'attachments21_single', // #011
    $attachments21_any    = 'attachments21_any',    // #012
    $attachments21_all    = 'attachments21_all';    // #014
  protected function validate_attachmentsByIds(array $attachmentids, Collection $keys): ?GResponse
  {
    // 1
    $vid = 21;
    $taggedtable = 'attachments' . $vid;
    if (!validtable($keys, $taggedtable)) {
      return null;
    }

    // 2
    $attachments = Attachment::find($attachmentids);
    // 10:no
    $gres = valid_key(10, self::$attachments21_no, Attachment::fulltableid(), $attachments, $keys, $vid, function (Collection $attachments) {
      return $attachments->isEmpty();
    }, '附件不存在！', '附件并非不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11:single
    $gres = valid_key(11, self::$attachments21_single, Attachment::fulltableid(), $attachments, $keys, $vid, function (Collection $attachments) {
      return $attachments->count() == 1;
    }, '附件存在1个！', '附件并非存在1个！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 12:any
    $gres = valid_key(12, self::$attachments21_any, Attachment::fulltableid(), $attachments, $keys, $vid, function (Collection $attachments) {
      return $attachments->isNotEmpty();
    }, '附件存在！', '附件并不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 14:all
    $gres = valid_key(14, self::$attachments21_all, Attachment::fulltableid(), $attachments, $keys, $vid, function (Collection $attachments) use ($attachmentids) {
      return $attachments->count() == count($attachmentids);
    }, '附件都存在！', '附件并非都存在！');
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
    return $this->respond_success(0, '根据多个附件编号验证多个附件成功！');
  }
}
