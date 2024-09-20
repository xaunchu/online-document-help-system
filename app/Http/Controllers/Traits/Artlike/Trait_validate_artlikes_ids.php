<?php

namespace App\Http\Controllers\Traits\Artlike;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use App\Http\Controllers\Traits\Trait_common;
use App\Models\Artlike;
use GResponse;
use Msg;

trait Trait_validate_artlikes_ids
{
  use Trait_common;
  protected function validate_artlikes_ids(Request $req, string $paraname = 'artlikesids', string $paralabel = '文章点赞编号集'): GResponse
  {
    $vid = 71;
    // 1
    if (!$req->has($paraname)) {
      return $this->respond_arghas((new Msg(1, $vid, Artlike::fulltableid()))->getMsgid(), $paralabel);
    }
    $rules = [
      $paraname => [
        'bail',
        // 2
        'required',
        // 3
        'array',
        function ($attribute, array $artlikesids, $fail) use ($vid) {
          $artlikesids = collect($artlikesids);
          // 4
          if (!$artlikesids->every(function ($artlikesid) {
            return is_int($artlikesid);
          })) {
            $fail((new Msg(4, $vid, Artlike::fulltableid(), '文章点赞的编号都必须是整数！'))->getFailmsg());
            return;
          }
        }
      ],
    ];

    $messages = [
      $paraname . '.required' => (new Msg(2, $vid, Artlike::fulltableid(), '参数（:attribute）必须非空！'))->getFailmsg(),
      $paraname . '.array' => (new Msg(3, $vid, Artlike::fulltableid(), '参数（:attribute）必须是数组！'))->getFailmsg(),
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
