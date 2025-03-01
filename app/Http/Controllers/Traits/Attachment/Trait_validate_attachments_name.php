<?php

namespace App\Http\Controllers\Traits\Attachment;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Attachment;
use GResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Msg;

trait Trait_validate_attachments_name
{
  use Trait_common;
  protected function validate_attachments_name(Request $req, string $paraname = 'name', string $paralabel = '附件名称'): GResponse
  {
    $vid = 52;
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
        'string',
        // 4
        'max:255',
      ],
    ];
    $messages = [
      $paraname . '.required' => (new Msg(2, $vid, Attachment::fulltableid(), '参数（:attribute）必须非空！'))->getFailmsg(),
      $paraname . '.string' => (new Msg(3, $vid, Attachment::fulltableid(), '参数（:attribute）必须是字符串！'))->getFailmsg(),
      $paraname . '.max' => (new Msg(4, $vid, Attachment::fulltableid(), '参数（:attribute）长度最大为255！'))->getFailmsg(),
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
