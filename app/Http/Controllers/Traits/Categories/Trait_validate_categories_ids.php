<?php

namespace App\Http\Controllers\Traits\Category;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use App\Http\Controllers\Traits\Trait_common;
use App\Models\Category;
use GResponse;
use Msg;


trait Trait_validate_categories_ids
{
  use Trait_common;
  protected function validate_categories_ids(Request $req, string $paraname = 'categoryids', string $paralabel = '类别编号集'): GResponse
  {
    $vid = 71;
    // 1
    if (!$req->has($paraname)) {
      return $this->respond_arghas((new Msg(1, $vid, Category::fulltableid()))->getMsgid(), $paralabel);
    }
    $rules = [
      $paraname => [
        'bail',
        // 2
        'required',
        // 3
        'array',
        function ($attribute, array $categoryids, $fail) use ($vid) {
          $categoryids = collect($categoryids);
          // 4
          if (!$categoryids->every(function ($categoryid) {
            return is_int($categoryid);
          })) {
            $fail((new Msg(4, $vid, Category::fulltableid(), '所有类别编号都必须是整数！'))->getFailmsg());
            return;
          }
        }
      ],
    ];

    $messages = [
      $paraname . '.required' => (new Msg(2, $vid, Category::fulltableid(), '参数（:attribute）必须非空！'))->getFailmsg(),
      $paraname . '.array' => (new Msg(3, $vid, Category::fulltableid(), '参数（:attribute）必须是数组！'))->getFailmsg(),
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
