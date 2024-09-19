<?php

namespace App\Http\Controllers\Traits\Artfavorites;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use App\Http\Controllers\Traits\Trait_common;
use App\Models\Artfavorite;
use GResponse;
use Msg;


trait Trait_validate_artfavorites_ids
{
  use Trait_common;
  protected function validate_artfavorites_ids(Request $req, string $paraname = 'artfavoriteids', string $paralabel = '文章收藏编号集'): GResponse
  {
    $vid = 71;
    // 1
    if (!$req->has($paraname)) {
      return $this->respond_arghas((new Msg(1, $vid, Artfavorite::fulltableid()))->getMsgid(), $paralabel);
    }
    $rules = [
      $paraname => [
        'bail',
        // 2
        'required',
        // 3
        'array',
        function ($attribute, array $artfavoriteids, $fail) use ($vid) {
          $artfavoriteids = collect($artfavoriteids);
          // 4
          if (!$artfavoriteids->every(function ($artfavoriteid) {
            return is_int($artfavoriteid);
          })) {
            $fail((new Msg(4, $vid, Artfavorite::fulltableid(), '所有文章收藏编号都必须是整数！'))->getFailmsg());
            return;
          }
        }
      ],
    ];

    $messages = [
      $paraname . '.required' => (new Msg(2, $vid, Artfavorite::fulltableid(), '参数（:attribute）必须非空！'))->getFailmsg(),
      $paraname . '.array' => (new Msg(3, $vid, Artfavorite::fulltableid(), '参数（:attribute）必须是数组！'))->getFailmsg(),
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
