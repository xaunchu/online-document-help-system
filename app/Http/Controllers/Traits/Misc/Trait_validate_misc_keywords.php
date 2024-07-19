<?php

/**
 * 该文件由Xauth项目维护
 * 
 * @version 20231212
 * 增加了局部变量$vid=52
 * @version 20230712
 */

namespace App\Http\Controllers\Traits\Misc;

use App\Http\Controllers\Traits\Trait_common;
use GResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Msg;

trait Trait_validate_misc_keywords
{
  use Trait_common;
  protected function validate_misc_keywords(Request $req, string $paraname = 'keywords', string $paralabel = '关键字'): GResponse
  {
    // 1
    $vid = 52;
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
        'between:0,32',
      ],
    ];
    $messages = [
      $paraname . '.string' => (new Msg(2, $vid, 0, '参数（:attribute）必须是字符串！'))->getFailmsg(),
      $paraname . '.between' => (new Msg(3, $vid, 0, '参数（:attribute）长度不合法！'))->getFailmsg(),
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
