<?php

namespace App\Http\Controllers\Traits\Attachment;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Attachment;
use GResponse;
use Illuminate\Support\Collection;

trait Trait_validate_attachmentById
{
  use Trait_common;
  abstract protected function validate_attachment(Attachment $attachment, Collection $keys): ?GResponse;
  static
    $attachments11_default = 'attachments11_default',
    $attachments11_nonexistent = 'attachments11_nonexistent', // #010
    $attachments11_existent    = 'attachments11_existent';    // #011
  protected function validate_attachmentById(int $attachmentid, Collection $keys): ?GResponse
  {
    $vid = 11;
    $taggedtable = Attachment::table . $vid;
    // 1
    if (!validtable($keys, $taggedtable)) {
      return null;
    }

    // 2
    $attachment = Attachment::find($attachmentid);
    // 10:nonexistent
    $gres = valid_key(10, self::$attachments11_nonexistent, Attachment::fulltableid(), $attachment, $keys, $vid, function (Attachment $attachment) {
      return empty($attachment);
    }, '文章不存在！', '文章并非不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());
    // 11:existent
    $gres = valid_key(11, self::$attachments11_existent, Attachment::fulltableid(), $attachment, $keys, $vid, function (Attachment $attachment) {
      return !empty($attachment);
    }, '文章存在！', '文章并不存在！');
    if (!$gres->issuccess()) return $this->respond_error($gres->getLoad('msg')->getMsgid(), $gres->getLoad('msg')->getUmsg());

    // 3
    rmcolval($keys, self::${$taggedtable . '_default'});
    if (validtable($keys, $taggedtable)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4
    if ($attachment) {
      $gres_attachment = $this->validate_attachment($attachment, $keys);
      if ($gres_attachment && !$gres_attachment->issuccess()) {
        return $gres_attachment;
      }
    }

    // 5
    return $this->respond_success(0, '根据附件编号获取单个附件验证成功');
  }
}
