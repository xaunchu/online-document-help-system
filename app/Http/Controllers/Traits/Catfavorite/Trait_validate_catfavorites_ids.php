<?php

namespace App\Http\Controllers\Traits\Catfavorite;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use App\Http\Controllers\Traits\Trait_common;
use App\Models\Catfavorite;

use GResponse;
use Msg;


trait Trait_validate_catfavorites_ids
{
  use Trait_common;
  protected function validate_catfavorites_ids(Request $req, string $paraname = 'catfavoriteids', string $paralabel = '类别收藏编号集'): GResponse
  {
    $vid = 71;
    // 1
    if (!$req->has($paraname)) {
      return $this->respond_arghas((new Msg(1, $vid, Catfavorite::fulltableid()))->getMsgid(), $paralabel);
    }
    $rules = [
      $paraname => [
        'bail',
        // 2
        'required',
        // 3
        'array',
        function ($attribute, array $catfavoriteids, $fail) use ($vid) {
          $catfavoriteids = collect($catfavoriteids);
          // 4
          if (!$catfavoriteids->every(function ($catfavoriteid) {
            return is_int($catfavoriteid);
          })) {
            $fail((new Msg(4, $vid, Catfavorite::fulltableid(), '所有类别收藏编号都必须是整数！'))->getFailmsg());
            return;
          }
        }
      ],
    ];

    $messages = [
      $paraname . '.required' => (new Msg(2, $vid, Catfavorite::fulltableid(), '参数（:attribute）必须非空！'))->getFailmsg(),
      $paraname . '.array' => (new Msg(3, $vid, Catfavorite::fulltableid(), '参数（:attribute）必须是数组！'))->getFailmsg(),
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
