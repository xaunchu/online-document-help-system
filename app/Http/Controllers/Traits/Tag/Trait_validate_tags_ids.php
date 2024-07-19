<?php

/**
 * 该文件由Xauth项目维护
 * 
 * @version 20231212
 */

namespace App\Http\Controllers\Traits\Tag;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use App\Http\Controllers\Traits\Trait_common;
use App\Models\Tag;
use GResponse;
use Msg;

trait Trait_validate_tags_ids
{
  use Trait_common;
  protected function validate_tags_ids(Request $req, string $paraname = 'tagids', string $paralabel = '单位编号'): GResponse
  {
    $vid = 71;
    // 1
    if (!$req->has($paraname)) {
      return $this->respond_arghas((new Msg(1, $vid, Tag::fulltableid()))->getMsgid(), $paralabel);
    }
    $rules = [
      $paraname => [
        'bail',
        // 2
        'required',
        // 3
        'array',
        function ($attribute, array $tagids, $fail) use ($vid) {
          $tagids = collect($tagids);
          // 4
          if (!$tagids->every(function ($tagid) {
            return is_int($tagid);
          })) {
            $fail((new Msg(4, $vid, Tag::fulltableid(), '所有单位编号都必须是整数！'))->getFailmsg());
            return;
          }
        }
      ],
    ];

    $messages = [
      $paraname . '.required' => (new Msg(2, $vid, Tag::fulltableid(), '参数（:attribute）必须非空！'))->getFailmsg(),
      $paraname . '.array' => (new Msg(3, $vid, Tag::fulltableid(), '参数（:attribute）必须是数组！'))->getFailmsg(),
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
