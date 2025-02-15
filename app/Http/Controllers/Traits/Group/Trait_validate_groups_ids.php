<?php

/**
 * 该文件由Org项目维护
 *
 * @version 20231216
 */

namespace App\Http\Controllers\Traits\Group;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use App\Http\Controllers\Traits\Trait_common;
use App\Models\Group;
use GResponse;
use Msg;

trait Trait_validate_groups_ids
{
  use Trait_common;
  protected function validate_groups_ids(Request $req, string $paraname = 'groupids', string $paralabel = '群体编号'): GResponse
  {
    $vid = 71;
    // 1
    if (!$req->has($paraname)) {
      return $this->respond_arghas((new Msg(1, $vid, Group::fulltableid()))->getMsgid(), $paralabel);
    }
    $rules = [
      $paraname => [
        'bail',
        // 2
        'required',
        // 3
        'array',
        function ($attribute, array $groupids, $fail) use ($vid) {
          $groupids = collect($groupids);
          // 4
          if (!$groupids->every(function ($groupid) {
            return is_int($groupid);
          })) {
            $fail((new Msg(4, $vid, Group::fulltableid(), '所有群体编号都必须是整数！'))->getFailmsg());
            return;
          }
        }
      ],
    ];

    $messages = [
      $paraname . '.required' => (new Msg(2, $vid, Group::fulltableid(), '参数（:attribute）必须非空！'))->getFailmsg(),
      $paraname . '.array' => (new Msg(3, $vid, Group::fulltableid(), '参数（:attribute）必须是数组！'))->getFailmsg(),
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
