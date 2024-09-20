<?php

namespace App\Http\Controllers\Traits\Catclick;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use App\Http\Controllers\Traits\Trait_common;
use App\Models\Catclick;
use GResponse;
use Msg;

trait Trait_validate_catclicks_ids
{
  use Trait_common;
  protected function validate_catclicks_ids(Request $req, string $paraname = 'catclickids', string $paralabel = '分类点击编号集'): GResponse
  {
    $vid = 71;
    // 1
    if (!$req->has($paraname)) {
      return $this->respond_arghas((new Msg(1, $vid, Catclick::fulltableid()))->getMsgid(), $paralabel);
    }
    $rules = [
      $paraname => [
        'bail',
        // 2
        'required',
        // 3
        'array',
        function ($attribute, array $catclickids, $fail) use ($vid) {
          $catclickids = collect($catclickids);
          // 4
          if (!$catclickids->every(function ($catclickid) {
            return is_int($catclickid);
          })) {
            $fail((new Msg(4, $vid, Catclick::fulltableid(), '所有分类点击编号都必须是整数！'))->getFailmsg());
            return;
          }
        }
      ],
    ];

    $messages = [
      $paraname . '.required' => (new Msg(2, $vid, Catclick::fulltableid(), '参数（:attribute）必须非空！'))->getFailmsg(),
      $paraname . '.array' => (new Msg(3, $vid, Catclick::fulltableid(), '参数（:attribute）必须是数组！'))->getFailmsg(),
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
