<?php

namespace App\Http\Controllers\Traits\Catcomment;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use App\Http\Controllers\Traits\Trait_common;
use App\Models\Catcomment;
use GResponse;
use Msg;


trait Trait_validate_catcomments_ids
{
  use Trait_common;
  protected function validate_catcomments_ids(Request $req, string $paraname = 'catcommentids', string $paralabel = '多个类别评论编号'): GResponse
  {
    $vid = 71;
    // 1
    if (!$req->has($paraname)) {
      return $this->respond_arghas((new Msg(1, $vid, Catcomment::fulltableid()))->getMsgid(), $paralabel);
    }
    $rules = [
      $paraname => [
        'bail',
        // 2
        'required',
        // 3
        'array',
        function ($attribute, array $catcommentids, $fail) use ($vid) {
          $catcommentids = collect($catcommentids);
          // 4
          if (!$catcommentids->every(function ($catcommentid) {
            return is_int($catcommentid);
          })) {
            $fail((new Msg(4, $vid, Catcomment::fulltableid(), '所有类别评论编号都必须是整数！'))->getFailmsg());
            return;
          }
        }
      ],
    ];

    $messages = [
      $paraname . '.required' => (new Msg(2, $vid, Catcomment::fulltableid(), '参数（:attribute）必须非空！'))->getFailmsg(),
      $paraname . '.array' => (new Msg(3, $vid, Catcomment::fulltableid(), '参数（:attribute）必须是数组！'))->getFailmsg(),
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
