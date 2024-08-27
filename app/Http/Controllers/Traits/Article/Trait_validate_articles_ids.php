<?php

namespace App\Http\Controllers\Traits\Article;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use App\Http\Controllers\Traits\Trait_common;
use App\Models\Article;
use GResponse;
use Msg;


trait Trait_validate_articles_ids
{
  use Trait_common;
  protected function validate_articles_ids(Request $req, string $paraname = 'articleids', string $paralabel = '文章编号集'): GResponse
  {
    $vid = 71;
    // 1
    if (!$req->has($paraname)) {
      return $this->respond_arghas((new Msg(1, $vid, Article::fulltableid()))->getMsgid(), $paralabel);
    }
    $rules = [
      $paraname => [
        'bail',
        // 2
        'required',
        // 3
        'array',
        function ($attribute, array $articleids, $fail) use ($vid) {
          $articleids = collect($articleids);
          // 4
          if (!$articleids->every(function ($articleid) {
            return is_int($articleid);
          })) {
            $fail((new Msg(4, $vid, Article::fulltableid(), '所有文章编号都必须是整数！'))->getFailmsg());
            return;
          }
        }
      ],
    ];

    $messages = [
      $paraname . '.required' => (new Msg(2, $vid, Article::fulltableid(), '参数（:attribute）必须非空！'))->getFailmsg(),
      $paraname . '.array' => (new Msg(3, $vid, Article::fulltableid(), '参数（:attribute）必须是数组！'))->getFailmsg(),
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
