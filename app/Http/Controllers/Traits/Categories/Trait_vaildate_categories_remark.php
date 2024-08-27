<?php

namespace App\Http\Controllers\Traits\Category;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use App\Http\Controllers\Traits\Trait_common;
use App\Models\Category;
use GResponse;
use Msg;

trait Trait_validate_categories_remark
{
  use Trait_common;
  protected function validate_categories_remark(Request $req, string $paraname = 'remark', string $paralabel = '类别备注'): GResponse
  {
    $vid = 56;
    // 1
    if (!$req->has($paraname)) {
      return $this->respond_arghas((new Msg(1, $vid, Category::fulltableid()))->getMsgid(), $paralabel);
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
      $paraname . '.string' => (new Msg(2, $vid, Category::fulltableid(), '参数（:attribute）必须是字符串！'))->getFailmsg(),
      $paraname . '.between' => (new Msg(3, $vid, Category::fulltableid(), '参数（:attribute）长度不合法！'))->getFailmsg(),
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
