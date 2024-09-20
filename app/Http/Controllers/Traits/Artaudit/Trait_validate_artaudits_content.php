<?php

namespace App\Http\Controllers\Traits\Artaudit;

use App\Http\Controllers\Traits\Trait_common;
use GResponse;
use Illuminate\Http\Request;
use App\Models\Artaudit;
use Illuminate\Support\Facades\Validator;
use Msg;

trait Trait_validate_artaudits_content
{
  use Trait_common;
  protected function validate_artaudits_content(Request $req, string $paraname = 'content', string $paralabel = '审核文章的内容'): GResponse
  {
    $vid = 53;
    // 1
    if (!$req->has($paraname)) {
      return $this->respond_arghas((new Msg(1, $vid, Artaudit::fulltableid()))->getMsgid(), $paralabel);
    }
    $rules = [
      $paraname => [
        'bail',
        'nullable',
        // 2
        'string',
        // 3
        'between:0,65535',
      ],
    ];
    $messages = [
      $paraname . '.string' => (new Msg(2, $vid, Artaudit::fulltableid(), '参数（:attribute）必须是字符串！'))->getFailmsg(),
      $paraname . '.between' => (new Msg(3, $vid, Artaudit::fulltableid(), '参数（:attribute）长度不合法！'))->getFailmsg(),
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
