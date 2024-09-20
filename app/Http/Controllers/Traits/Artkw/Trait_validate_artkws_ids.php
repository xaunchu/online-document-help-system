<?php

namespace App\Http\Controllers\Traits\Artkw;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use App\Http\Controllers\Traits\Trait_common;
use App\Models\Artkw;
use GResponse;
use Msg;

trait Trait_validate_artkws_ids
{
  use Trait_common;
  protected function validate_artkws_ids(Request $req, string $paraname = 'artkwids', string $paralabel = '文章关键词编号集'): GResponse
  {
    $vid = 71;
    // 1
    if (!$req->has($paraname)) {
      return $this->respond_arghas((new Msg(1, $vid, Artkw::fulltableid()))->getMsgid(), $paralabel);
    }
    $rules = [
      $paraname => [
        'bail',
        // 2
        'required',
        // 3
        'array',
        function ($attribute, array $artkwids, $fail) use ($vid) {
          $artkwids = collect($artkwids);
          // 4
          if (!$artkwids->every(function ($artkwid) {
            return is_int($artkwid);
          })) {
            $fail((new Msg(4, $vid, Artkw::fulltableid(), '所有文章关键词编号都必须是整数！'))->getFailmsg());
            return;
          }
        }
      ],
    ];

    $messages = [
      $paraname . '.required' => (new Msg(2, $vid, Artkw::fulltableid(), '参数（:attribute）必须非空！'))->getFailmsg(),
      $paraname . '.array' => (new Msg(3, $vid, Artkw::fulltableid(), '参数（:attribute）必须是数组！'))->getFailmsg(),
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
