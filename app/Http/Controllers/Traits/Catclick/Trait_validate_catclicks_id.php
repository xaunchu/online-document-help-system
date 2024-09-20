<?php

namespace App\Http\Controllers\Traits\Catclick;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use App\Http\Controllers\Traits\Trait_common;
use App\Models\Catclick;
use GResponse;
use Msg;

trait Trait_validate_catclicks_id
{
  use Trait_common;
  protected function validate_catclicks_id(Request $req, string $paraname = 'catclickid', string $paralabel = '分类点击编号'): GResponse
  {
    $vid = 51;
    if (!$req->has($paraname)) {
      return $this->respond_arghas((new Msg(1, $vid, Catclick::fulltableid()))->getMsgid(), $paralabel);
    }
    $rules = [
      $paraname => [
        'bail',
        'required',
        'integer',
      ],
    ];

    $messages = [
      $paraname . '.required' => (new Msg(2, $vid, Catclick::fulltableid(), '参数（:attribute）必须非空！'))->getFailmsg(),
      $paraname . '.integer' => (new Msg(3, $vid, Catclick::fulltableid(), '参数（:attribute）必须是整数！'))->getFailmsg(),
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
