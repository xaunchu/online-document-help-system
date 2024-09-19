<?php

namespace App\Http\Controllers\Traits\Artclick;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use App\Http\Controllers\Traits\Trait_common;
use App\Models\Artclick;
use GResponse;
use Msg;

trait Trait_validate_artclicks_ids
{
  use Trait_common;
  protected function validate_artclicks_ids(Request $req, string $paraname = 'artclickids', string $paralabel = '文章点击编号集'): GResponse
  {
    $vid = 71;
    // 1
    if (!$req->has($paraname)) {
      return $this->respond_arghas((new Msg(1, $vid, Artclick::fulltableid()))->getMsgid(), $paralabel);
    }
    $rules = [
      $paraname => [
        'bail',
        // 2
        'required',
        // 3
        'array',
        function ($attribute, array $artclickids, $fail) use ($vid) {
          $artclickids = collect($artclickids);
          // 4
          if (!$artclickids->every(function ($artclickid) {
            return is_int($artclickid);
          })) {
            $fail((new Msg(4, $vid, Artclick::fulltableid(), '所有文章点击编号都必须是整数！'))->getFailmsg());
            return;
          }
        }
      ],
    ];

    $messages = [
      $paraname . '.required' => (new Msg(2, $vid, Artclick::fulltableid(), '参数（:attribute）必须非空！'))->getFailmsg(),
      $paraname . '.array' => (new Msg(3, $vid, Artclick::fulltableid(), '参数（:attribute）必须是数组！'))->getFailmsg(),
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
