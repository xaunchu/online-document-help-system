<?php

/**
 * 该文件由Xauth项目维护
 * 
 * @version 20231213
 */

namespace App\Http\Controllers\Traits\User;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

trait Trait_validate_users_id
{
  protected function validate_users_id(Request $req, string $paraname = 'uid', string $paralabel = '用户编号')
  {
    // 1
    if (!$req->has($paraname)) {
      return $this->respond_arghas(1, $paralabel);
    }
    $rules = [
      $paraname => [
        'bail',
        // 2
        'required',
        // 3
        'integer',
      ],
    ];
    $messages = [
      $paraname . '.required' => '2|参数（:attribute）不能为空！',
      $paraname . '.integer' => '3|参数（:attribute）必须是整数！',
    ];
    $attributes = [
      $paraname => $paralabel,
    ];
    $validator = Validator::make($req->all(), $rules, $messages, $attributes);
    if ($validator->fails()) {
      return $this->respond_validate($validator->errors());
    }
    // 通过验证
    return $this->respond_success(0, '通过验证！');
  }
}
