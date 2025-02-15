<?php

/**
 * 该文件由Org项目维护
 *
 * @version 20231212
 */

namespace App\Http\Controllers\Traits\Organization;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use App\Http\Controllers\Traits\Trait_common;
use App\Models\Organization;
use GResponse;
use Msg;

trait Trait_validate_organizations_ids
{
  use Trait_common;
  protected function validate_organizations_ids(Request $req, string $paraname = 'orgids', string $paralabel = '部门编号'): GResponse
  {
    $vid = 71;
    // 1
    if (!$req->has($paraname)) {
      return $this->respond_arghas((new Msg(1, $vid, Organization::fulltableid()))->getMsgid(), $paralabel);
    }
    $rules = [
      $paraname => [
        'bail',
        // 2
        'required',
        // 3
        'array',
        function ($attribute, array $orgids, $fail) use ($vid) {
          $orgids = collect($orgids);
          // 4
          if (!$orgids->every(function ($orgid) {
            return is_int($orgid);
          })) {
            $fail((new Msg(4, $vid, Organization::fulltableid(), '所有部门编号都必须是整数！'))->getFailmsg());
            return;
          }
        }
      ],
    ];

    $messages = [
      $paraname . '.required' => (new Msg(2, $vid, Organization::fulltableid(), '参数（:attribute）必须非空！'))->getFailmsg(),
      $paraname . '.array' => (new Msg(3, $vid, Organization::fulltableid(), '参数（:attribute）必须是数组！'))->getFailmsg(),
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
