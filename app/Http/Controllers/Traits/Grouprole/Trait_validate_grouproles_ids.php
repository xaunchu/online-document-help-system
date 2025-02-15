<?php

/**
 * 该文件由Xauth项目维护
 * 
 * @version 20240712
 */

namespace App\Http\Controllers\Traits\Grouprole;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use App\Http\Controllers\Traits\Trait_common;
use App\Models\Grouprole;
use GResponse;
use Msg;

trait Trait_validate_grouproles_ids
{
  use Trait_common;
  protected function validate_grouproles_ids(Request $req, string $paraname = 'grouproleids', string $paralabel = '群体类型编号'): GResponse
  {
    $vid = 71;
    // 1
    if (!$req->has($paraname)) {
      return $this->respond_arghas((new Msg(1, $vid, Grouprole::fulltableid()))->getMsgid(), $paralabel);
    }
    $rules = [
      $paraname => [
        'bail',
        // 2
        'required',
        // 3
        'array',
        function ($attribute, array $grouproleids, $fail) use ($vid) {
          $grouproleids = collect($grouproleids);
          // 4
          if (!$grouproleids->every(function ($grouproleid) {
            return is_int($grouproleid);
          })) {
            $fail((new Msg(4, $vid, Grouprole::fulltableid(), '所有群体类型编号都必须是整数！'))->getFailmsg());
            return;
          }
        }
      ],
    ];

    $messages = [
      $paraname . '.required' => (new Msg(2, $vid, Grouprole::fulltableid(), '参数（:attribute）必须非空！'))->getFailmsg(),
      $paraname . '.array' => (new Msg(3, $vid, Grouprole::fulltableid(), '参数（:attribute）必须是数组！'))->getFailmsg(),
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
