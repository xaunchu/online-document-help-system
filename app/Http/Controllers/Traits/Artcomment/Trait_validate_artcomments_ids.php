<?php

namespace App\Http\Controllers\Traits\Artcomment;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use App\Http\Controllers\Traits\Trait_common;
use App\Models\Artcomment;
use GResponse;
use Msg;

trait Trait_validate_artcomments_ids
{
  use Trait_common;
  protected function validate_artcomments_ids(Request $req, string $paraname = 'artcommentids', string $paralabel = '文章评论编号集'): GResponse
  {
    $vid = 71;
    // 1
    if (!$req->has($paraname)) {
      return $this->respond_arghas((new Msg(1, $vid, Artcomment::fulltableid()))->getMsgid(), $paralabel);
    }
    $rules = [
      $paraname => [
        'bail',
        // 2
        'required',
        // 3
        'array',
        function ($attribute, array $artcommentids, $fail) use ($vid) {
          $artcommentids = collect($artcommentids);
          // 4
          if (!$artcommentids->every(function ($artcommentid) {
            return is_int($artcommentid);
          })) {
            $fail((new Msg(4, $vid, Artcomment::fulltableid(), '所有文章评论编号都必须是整数！'))->getFailmsg());
            return;
          }
        }
      ],
    ];

    $messages = [
      $paraname . '.required' => (new Msg(2, $vid, Artcomment::fulltableid(), '参数（:attribute）必须非空！'))->getFailmsg(),
      $paraname . '.array' => (new Msg(3, $vid, Artcomment::fulltableid(), '参数（:attribute）必须是数组！'))->getFailmsg(),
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
