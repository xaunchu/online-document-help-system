<?php

namespace App\Http\Controllers\Traits\Attachment;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use App\Http\Controllers\Traits\Trait_common;
use App\Models\Attachment;
use GResponse;
use Msg;


trait Trait_validate_attachments_ids
{
  use Trait_common;
  protected function validate_attachments_ids(Request $req, string $paraname = 'attachmentids', string $paralabel = '附件编号'): GResponse
  {
    $vid = 71;
    // 1
    if (!$req->has($paraname)) {
      return $this->respond_arghas((new Msg(1, $vid, Attachment::fulltableid()))->getMsgid(), $paralabel);
    }
    $rules = [
      $paraname => [
        'bail',
        // 2
        'required',
        // 3
        'array',
        function ($attribute, array $attachmentids, $fail) use ($vid) {
          $attachmentids = collect($attachmentids);
          // 4
          if (!$attachmentids->every(function ($attachmentid) {
            return is_int($attachmentid);
          })) {
            $fail((new Msg(4, $vid, Attachment::fulltableid(), '所有附件编号都必须是整数！'))->getFailmsg());
            return;
          }
        }
      ],
    ];

    $messages = [
      $paraname . '.required' => (new Msg(2, $vid, Attachment::fulltableid(), '参数（:attribute）必须非空！'))->getFailmsg(),
      $paraname . '.array' => (new Msg(3, $vid, Attachment::fulltableid(), '参数（:attribute）必须是数组！'))->getFailmsg(),
    ];
    $attributes = [
      $paraname => $paralabel,
    ];
    $validator = Validator::make($req->all(), $rules, $messages, $attributes);
    if ($validator->fails()) {
      return $this->respond_validate($validator->errors());
    }

    return $this->respond_success(0, $paralabel . '合法！');
  }
}
