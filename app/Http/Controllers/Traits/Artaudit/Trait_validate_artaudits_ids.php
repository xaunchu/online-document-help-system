<?php

namespace App\Http\Controllers\Traits\Artaudit;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use App\Http\Controllers\Traits\Trait_common;
use App\Models\Artaudit;
use GResponse;
use Msg;

trait Trait_validate_artaudits_ids
{
  use Trait_common;
  protected function validate_artaudits_ids(Request $req, string $paraname = 'artauditsids', string $paralabel = '文章审核编号集'): GResponse
  {
    $vid = 71;
    // 1
    if (!$req->has($paraname)) {
      return $this->respond_arghas((new Msg(1, $vid, Artaudit::fulltableid()))->getMsgid(), $paralabel);
    }
    $rules = [
      $paraname => [
        'bail',
        // 2
        'required',
        // 3
        'array',
        function ($attribute, array $artauditsids, $fail) use ($vid) {
          $artauditsids = collect($artauditsids);
          // 4
          if (!$artauditsids->every(function ($artauditsid) {
            return is_int($artauditsid);
          })) {
            $fail((new Msg(4, $vid, Artaudit::fulltableid(), '文章审核编号都必须是整数！'))->getFailmsg());
            return;
          }
        }
      ],
    ];

    $messages = [
      $paraname . '.required' => (new Msg(2, $vid, Artaudit::fulltableid(), '参数（:attribute）必须非空！'))->getFailmsg(),
      $paraname . '.array' => (new Msg(3, $vid, Artaudit::fulltableid(), '参数（:attribute）必须是数组！'))->getFailmsg(),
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
