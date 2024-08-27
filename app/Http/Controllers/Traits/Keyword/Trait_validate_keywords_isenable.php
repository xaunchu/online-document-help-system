<?php

namespace App\Http\Controllers\Traits\Keyword;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use App\Http\Controllers\Traits\Trait_common;
use App\Models\Keyword;
use GResponse;
use Msg;

trait Trait_validate_keywords_isenable
{
  use Trait_common;
  protected function validate_keywords_isenable(Request $req, string $paraname = 'isenable', string $paralabel = '关键字是否启用'): GResponse
  {
    $vid = 53;
    // 1
    if (!$req->has($paraname)) {
      return $this->respond_arghas((new Msg(1, $vid, Keyword::fulltableid()))->getMsgid(), $paralabel);
    }
    $rules = [
      $paraname => [
        'bail',
        // 2
        'required',
        // 3
        'string',
        // 4
        'size:1',
        // 5
        'in:y,n',
      ],
    ];

    $messages = [
      $paraname . '.required' => (new Msg(2, $vid, Keyword::fulltableid(), '参数（:attribute）必须非空！'))->getFailmsg(),
      $paraname . '.string' => (new Msg(3, $vid, Keyword::fulltableid(), '参数（:attribute）必须是字符串！'))->getFailmsg(),
      $paraname . '.size' => (new Msg(4, $vid, Keyword::fulltableid(), '参数（:attribute）长度必须是1！'))->getFailmsg(),
      $paraname . '.in' => (new Msg(5, $vid, Keyword::fulltableid(), '参数（:attribute）取值不合法！'))->getFailmsg(),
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
