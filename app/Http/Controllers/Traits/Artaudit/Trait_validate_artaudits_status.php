<?php

namespace App\Http\Controllers\Traits\Artaudit;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Artaudit;
use GResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Msg;

trait Trait_validate_artaudits_status
{
  use Trait_common;
  protected function validate_artaudits_status(Request $req, string $paraname = 'status', string $paralabel = '文章审核状态'): GResponse
  {
    $vid = 52;
    // 1
    if (!$req->has($paraname)) {
      return $this->respond_arghas((new Msg(1, $vid))->getMsgid(), $paralabel);
    }
    $rules = [
      $paraname => [
        'bail',
        // 2
        'required',
        // 3
        'string',
        // 4
        'between:7,9',
        // 5
        'in:' . collect(Artaudit::statuses)->keys()->implode(','),

      ],
    ];
    $messages = [
      $paraname . '.required' => (new Msg(2, $vid, Artaudit::fulltableid(), '参数（:attribute）必须非空！'))->getFailmsg(),
      $paraname . '.string' => (new Msg(3, $vid, Artaudit::fulltableid(), '参数（:attribute）必须是字符串！'))->getFailmsg(),
      $paraname . '.between' => (new Msg(4, $vid, Artaudit::fulltableid(), '参数（:attribute）长度必须是7-9！'))->getFailmsg(),
      $paraname . '.in' => (new Msg(5, $vid, Artaudit::fulltableid(), '参数（:attribute）取值不合法！'))->getFailmsg(),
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
