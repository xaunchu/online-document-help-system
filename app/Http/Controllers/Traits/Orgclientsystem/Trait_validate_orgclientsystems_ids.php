<?php

namespace App\Http\Controllers\Traits\Orgclientsystem;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use App\Http\Controllers\Traits\Trait_common;
use App\Models\Orgclientsystem;
use GResponse;
use Msg;

trait Trait_validate_orgclientsystems_ids
{
  use Trait_common;
  protected function validate_orgclientsystems_ids(Request $req, string $paraname = 'orgclientsystemids', string $paralabel = '部门应用系统编号'): GResponse
  {
    $vid = 71;
    // 1
    if (!$req->has($paraname)) {
      return $this->respond_arghas((new Msg(1, $vid, Orgclientsystem::fulltableid()))->getMsgid(), $paralabel);
    }
    $rules = [
      $paraname => [
        'bail',
        // 2
        'required',
        // 3
        'integer',
        function ($attribute, array $orgclientsystemids, $fail) use ($vid) {
          $orgclientsystemids = collect($orgclientsystemids);
          // 4
          if (!$orgclientsystemids->every(function ($orgclientsystemid) {
            return is_int($orgclientsystemid);
          })) {
            $fail((new Msg(4, $vid, Orgclientsystem::fulltableid(), '所有部门应用系统编号都必须是整数！'))->getFailmsg());
            return;
          }
        }
      ],
    ];

    $messages = [
      $paraname . '.required' => (new Msg(2, $vid, Orgclientsystem::fulltableid(), '参数（:attribute）必须非空！'))->getFailmsg(),
      $paraname . '.integer' => (new Msg(3, $vid, Orgclientsystem::fulltableid(), '参数（:attribute）必须是整数！'))->getFailmsg(),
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
