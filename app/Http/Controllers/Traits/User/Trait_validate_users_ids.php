<?php

/**
 * 该文件由Xauth项目维护
 * 
 * @version 20231213
 */

namespace App\Http\Controllers\Traits\User;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use App\Http\Controllers\Traits\Trait_common;
use App\Models\User;
use GResponse;
use Msg;

trait Trait_validate_users_ids
{
  use Trait_common;
  protected function validate_users_ids(Request $req, string $paraname = 'userids', string $paralabel = '用户编号'): GResponse
  {
    $vid = 71;
    // 1
    if (!$req->has($paraname)) {
      return $this->respond_arghas((new Msg(1, $vid, User::fulltableid()))->getMsgid(), $paralabel);
    }
    $rules = [
      $paraname => [
        'bail',
        // 2
        'required',
        // 3
        'array',
        function ($attribute, array $userids, $fail) use ($vid) {
          $userids = collect($userids);
          // 4
          if (!$userids->every(function ($userid) {
            return is_int($userid);
          })) {
            $fail((new Msg(4, $vid, User::fulltableid(), '所有用户编号都必须是整数！'))->getFailmsg());
            return;
          }
        }
      ],
    ];

    $messages = [
      $paraname . '.required' => (new Msg(2, $vid, User::fulltableid(), '参数（:attribute）必须非空！'))->getFailmsg(),
      $paraname . '.array' => (new Msg(3, $vid, User::fulltableid(), '参数（:attribute）必须是数组！'))->getFailmsg(),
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
