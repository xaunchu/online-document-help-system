<?php

namespace App\Http\Controllers\Traits\Attachment;

use App\Http\Controllers\Traits\Trait_common;
use GResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use App\Models\Attachment;
use Msg;

trait Trait_validate_attachments_ext
{
  use Trait_common;
  protected function validate_attachments_ext(Request $req, string $paraname = 'ext', string $paralabel = '扩展名'): GResponse
  {
    $vid = 53;
    // 1
    if (!$req->has($paraname)) {
      return $this->respond_arghas((new Msg(1, $vid))->getMsgid(), $paralabel);
    }
    $rules = [
      $paraname => [
        'bail',
        'nullable',
        // 2
        'string',
        // 3
        'max:10',
      ],
    ];
    $messages = [
      $paraname . '.string' => (new Msg(2, $vid, Attachment::fulltableid(), '参数（:attribute）必须是字符串！'))->getFailmsg(),
      $paraname . '.max' => (new Msg(3, $vid, Attachment::fulltableid(), '参数（:attribute）长度最大为10！'))->getFailmsg(),
    ];
    $attributes = [
      $paraname => $paralabel,
    ];
    $validator = Validator::make($req->all(), $rules, $messages, $attributes);
    if ($validator->fails()) {
      return $this->respond_validate($validator->errors());
    }

    // 通过验证
    return $this->respond_success(0, $paralabel . '合法！');
  }
}
