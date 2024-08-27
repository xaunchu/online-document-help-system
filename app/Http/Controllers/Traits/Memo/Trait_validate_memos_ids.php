<?php

namespace App\Http\Controllers\Traits\Memo;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use App\Http\Controllers\Traits\Trait_common;
use App\Models\Memo;
use GResponse;
use Msg;


trait Trait_validate_memos_ids
{
  use Trait_common;
  protected function validate_memos_ids(Request $req, string $paraname = 'memoids', string $paralabel = '便签编号集'): GResponse
  {
    $vid = 71;
    // 1
    if (!$req->has($paraname)) {
      return $this->respond_arghas((new Msg(1, $vid, Memo::fulltableid()))->getMsgid(), $paralabel);
    }
    $rules = [
      $paraname => [
        'bail',
        // 2
        'required',
        // 3
        'array',
        function ($attribute, array $memoids, $fail) use ($vid) {
          $memoids = collect($memoids);
          // 4
          if (!$memoids->every(function ($memoid) {
            return is_int($memoid);
          })) {
            $fail((new Msg(4, $vid, Memo::fulltableid(), '所有文章编号都必须是整数！'))->getFailmsg());
            return;
          }
        }
      ],
    ];

    $messages = [
      $paraname . '.required' => (new Msg(2, $vid, Memo::fulltableid(), '参数（:attribute）必须非空！'))->getFailmsg(),
      $paraname . '.array' => (new Msg(3, $vid, Memo::fulltableid(), '参数（:attribute）必须是数组！'))->getFailmsg(),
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
