<?php

namespace App\Http\Controllers\Traits\Keyword;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use App\Http\Controllers\Traits\Trait_common;
use App\Models\Keyword;
use GResponse;
use Msg;


trait Trait_validate_keywords_ids
{
  use Trait_common;
  protected function validate_keywords_ids(Request $req, string $paraname = 'keywordids', string $paralabel = '关键字编号集'): GResponse
  {
    $vid = 71;
    // 1
    if (!$req->has($paraname)) {
      return $this->respond_arghas((new Msg(1, $vid, Keyword::fulltableid()))->getMsgid(), $paralabel);
    }
    $rules = [
      $paraname => [
        'bail',
        // 2
        'required',
        // 3
        'array',
        function ($attribute, array $keywordids, $fail) use ($vid) {
          $keywordids = collect($keywordids);
          // 4
          if (!$keywordids->every(function ($keywordid) {
            return is_int($keywordid);
          })) {
            $fail((new Msg(4, $vid, Keyword::fulltableid(), '所有关键字编号都必须是整数！'))->getFailmsg());
            return;
          }
        }
      ],
    ];

    $messages = [
      $paraname . '.required' => (new Msg(2, $vid, Keyword::fulltableid(), '参数（:attribute）必须非空！'))->getFailmsg(),
      $paraname . '.array' => (new Msg(3, $vid, Keyword::fulltableid(), '参数（:attribute）必须是数组！'))->getFailmsg(),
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
