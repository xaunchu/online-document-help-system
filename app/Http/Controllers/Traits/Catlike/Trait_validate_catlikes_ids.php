<?php

namespace App\Http\Controllers\Traits\Catlike;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use App\Http\Controllers\Traits\Trait_common;
use App\Models\Catlike;
use GResponse;
use Msg;

trait Trait_validate_catlikes_ids
{
  use Trait_common;
  protected function validate_catlikes_ids(Request $req, string $paraname = 'catlikeids', string $paralabel = '分类点赞编号集'): GResponse
  {
    $vid = 71;
    // 1
    if (!$req->has($paraname)) {
      return $this->respond_arghas((new Msg(1, $vid, Catlike::fulltableid()))->getMsgid(), $paralabel);
    }
    $rules = [
      $paraname => [
        'bail',
        // 2
        'required',
        // 3
        'array',
        function ($attribute, array $catlikeids, $fail) use ($vid) {
          $catlikeids = collect($catlikeids);
          // 4
          if (!$catlikeids->every(function ($catlikeid) {
            return is_int($catlikeid);
          })) {
            $fail((new Msg(4, $vid, Catlike::fulltableid(), '所有分类点赞编号都必须是整数！'))->getFailmsg());
            return;
          }
        }
      ],
    ];

    $messages = [
      $paraname . '.required' => (new Msg(2, $vid, Catlike::fulltableid(), '参数（:attribute）必须非空！'))->getFailmsg(),
      $paraname . '.array' => (new Msg(3, $vid, Catlike::fulltableid(), '参数（:attribute）必须是数组！'))->getFailmsg(),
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
