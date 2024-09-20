<?php

namespace App\Http\Controllers\Traits\Artcomment;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use App\Http\Controllers\Traits\Trait_common;
use App\Models\Artcomment;
use GResponse;
use Msg;

trait Trait_validate_artcomments_content
{
  use Trait_common;
  protected function validate_artcomments_content(Request $req, string $paraname = 'content', string $paralabel = '评论内容'): GResponse
  {
    $vid = 52;
    $rules = [
      $paraname => [
        'nullable',
        'string',
        'between:0,65535',
      ],
    ];

    $messages = [
      $paraname . '.string' => (new Msg(2, $vid, Artcomment::fulltableid(), '参数（:attribute）必须是文本！'))->getFailmsg(),
      $paraname . '.between' => (new Msg(3, $vid, Artcomment::fulltableid(), '参数（:attribute）长度必须在0到65535之间！'))->getFailmsg(),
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
