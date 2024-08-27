<?php

namespace App\Http\Controllers\Traits\Memo;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use App\Http\Controllers\Traits\Trait_common;
use App\Models\Memo;
use GResponse;
use Msg;

trait Trait_validate_memos_name
{
  use Trait_common;
  protected function validate_memos_name(Request $req, string $paraname = 'name', string $paralabel = '便签名称'): GResponse
  {
    $vid = 52;
    // 1
    if (!$req->has($paraname)) {
      return $this->respond_arghas((new Msg(1, $vid, Memo::fulltableid()))->getMsgid(), $paralabel);
    }
    $rules = [
      $paraname => [
        'bail',
        // 2
        'required',
        // 3
        'string',
        // 4
        'between:1,255',
      ],
    ];

    $messages = [
      $paraname . '.required' => (new Msg(2, $vid, Memo::fulltableid(), '参数（:attribute）必须非空！'))->getFailmsg(),
      $paraname . '.string' => (new Msg(3, $vid, Memo::fulltableid(), '参数（:attribute）必须是整数！'))->getFailmsg(),
      $paraname . '.between' => (new Msg(4, $vid, Memo::fulltableid(), '参数（:attribute）长度必须是1-255！'))->getFailmsg(),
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
