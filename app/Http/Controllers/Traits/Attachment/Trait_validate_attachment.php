<?php

namespace App\Http\Controllers\Traits\Attachment;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Attachment;
use GResponse;
use Illuminate\Support\Collection;

trait Trait_validate_attachment
{
  use Trait_common;
  abstract protected function validate_articleById(int $articleid, Collection $keys): ?GResponse;
  static
    $attachments1_default = 'attachments1_default';
  protected function validate_attachment(Attachment $attachment, Collection $keys): ?GResponse
  {
    // 1
    $vid = 1;
    if (!validtable($keys, 'attachments' . $vid)) {
      return null;
    }

    // 2

    // 3
    rmcolval($keys, self::${'attachments' . $vid . '_default'});
    if (validtable($keys, 'attachments' . $vid)) {
      klog(__FILE__, __LINE__, '存在未完成的验证！');
    }

    // 4
    // 902.11.articleById
    $gres_articleById = $this->validate_articleById($attachment->articleid, $keys);
    if ($gres_articleById && !$gres_articleById->issuccess()) {
      return $gres_articleById;
    }

    // 5
    return $this->respond_success(0, '单个附件验证成功！');
  }
}
