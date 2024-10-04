<?php

namespace App\Http\Controllers\Traits\Artaudit;

use App\Http\Controllers\Traits\Trait_common;
use GResponse;
use Illuminate\Http\Request;
use App\Models\Artaudit;
use Illuminate\Support\Facades\Validator;
use Msg;

trait Trait_validate_artaudits_point
{
  use Trait_common;
  protected function validate_artaudits_point(Request $req, string $paraname = 'point', string $paralabel = '文章审核分数'): GResponse
  {
    $vid = 54;
    // 1
    if (!$req->has($paraname)) {
      return $this->respond_arghas((new Msg(1, $vid, Artaudit::fulltableid()))->getMsgid(), $paralabel);
    }
    $rules = [
      $paraname => [
        'bail',
        'nullable',
        // 2
        'integer',
        // 3
        'between:1,255',
      ],
    ];
    $messages = [
      $paraname . '.integer' => (new Msg(2, $vid, Artaudit::fulltableid(), '参数（:attribute）必须是整数！'))->getFailmsg(),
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
