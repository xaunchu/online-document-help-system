<?php

/**
 * 该文件由Xauth项目维护
 *
 * @version 20240827
 * 将between规则改为max
 * @version 20231212
 * 增加了函数参数$vid
 * @version 20230712
 */

namespace App\Http\Controllers\Traits\Misc;

use App\Http\Controllers\Traits\Trait_common;
use GResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Msg;

trait Trait_validate_misc_remark_
{
  use Trait_common;
  private function validate_misc_remark_(Request $req, string $paraname = 'remark', string $paralabel = '说明', $vid = 0): GResponse
  {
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
        'max:65535',
      ],
    ];
    $messages = [
      $paraname . '.string' => (new Msg(2, $vid, 0, '参数（:attribute）必须是字符串！'))->getFailmsg(),
      $paraname . '.max' => (new Msg(3, $vid, 0, '参数（:attribute）超过最大长度！'))->getFailmsg(),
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
