<?php

/**
 * 该文件由Xauth项目维护
 * 
 * @version 20240616
 */

namespace App\Http\Controllers\Traits\Misc;

use App\Http\Controllers\Traits\Trait_common;
use GResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Msg;

trait Trait_validate_misc_url
{
  use Trait_common;
  protected function validate_misc_url(Request $req, string $paraname = 'url', string $paralabel = '网址'): GResponse
  {
    // 1
    $vid = 54;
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
        'max:255',
        // 5
        'url',
      ],
    ];
    $messages = [
      $paraname . '.required' => (new Msg(2, $vid, 0, '参数（:attribute）不能是空！'))->getFailmsg(),
      $paraname . '.string' => (new Msg(3, $vid, 0, '参数（:attribute）必须是字符串！'))->getFailmsg(),
      $paraname . '.max' => (new Msg(4, $vid, 0, '参数（:attribute）长度不能超过255！'))->getFailmsg(),
      $paraname . '.url' => (new Msg(5, $vid, 0, '参数（:attribute）不是有效的URL网址！'))->getFailmsg(),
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
