<?php

namespace App\Http\Controllers\Traits\Catkw;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use App\Http\Controllers\Traits\Trait_common;
use App\Models\Catkw;
use GResponse;
use Msg;


trait Trait_validate_catkws_ids
{
  use Trait_common;
  protected function validate_catkws_ids(Request $req, string $paraname = 'catkwids', string $paralabel = '类别关键字编号集'): GResponse
  {
    $vid = 71;
    // 1
    if (!$req->has($paraname)) {
      return $this->respond_arghas((new Msg(1, $vid, Catkw::fulltableid()))->getMsgid(), $paralabel);
    }
    $rules = [
      $paraname => [
        'bail',
        // 2
        'required',
        // 3
        'array',
        function ($attribute, array $catkwids, $fail) use ($vid) {
          $catkwids = collect($catkwids);
          // 4
          if (!$catkwids->every(function ($catkwid) {
            return is_int($catkwid);
          })) {
            $fail((new Msg(4, $vid, Catkw::fulltableid(), '所有类别关键字编号都必须是整数！'))->getFailmsg());
            return;
          }
        }
      ],
    ];

    $messages = [
      $paraname . '.required' => (new Msg(2, $vid, Catkw::fulltableid(), '参数（:attribute）必须非空！'))->getFailmsg(),
      $paraname . '.array' => (new Msg(3, $vid, Catkw::fulltableid(), '参数（:attribute）必须是数组！'))->getFailmsg(),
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
