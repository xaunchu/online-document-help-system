<?php

namespace App\Http\Controllers\Traits\Groupuser;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use App\Http\Controllers\Traits\Trait_common;
use App\Models\Groupuser;
use GResponse;
use Msg;

trait Trait_validate_groupusers_ids
{
  use Trait_common;
  protected function validate_groupusers_ids(Request $req, string $paraname = 'groupuserids', string $paralabel = '群体成员编号'): GResponse
  {
    $vid = 71;
    // 1
    if (!$req->has($paraname)) {
      return $this->respond_arghas((new Msg(1, $vid, Groupuser::fulltableid()))->getMsgid(), $paralabel);
    }
    $rules = [
      $paraname => [
        'bail',
        // 2
        'required',
        // 3
        'array',
        function ($attribute, array $groupuserids, $fail) use ($vid) {
          $groupuserids = collect($groupuserids);
          // 4
          if (!$groupuserids->every(function ($groupuserid) {
            return is_int($groupuserid);
          })) {
            $fail((new Msg(4, $vid, Groupuser::fulltableid(), '所有群体成员编号都必须是整数！'))->getFailmsg());
            return;
          }
        }
      ],
    ];

    $messages = [
      $paraname . '.required' => (new Msg(2, $vid, Groupuser::fulltableid(), '参数（:attribute）必须非空！'))->getFailmsg(),
      $paraname . '.array' => (new Msg(3, $vid, Groupuser::fulltableid(), '参数（:attribute）必须是数组！'))->getFailmsg(),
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
