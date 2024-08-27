<?php

namespace App\Http\Controllers\Traits\Article;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Article;
use GResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Msg;

trait Trait_validate_articles_isdeleted
{
  use Trait_common;
  private function validate_articles_isdeleted(Request $req, string $paraname = 'isdeleted', string $paralabel = '文章是否删除', $vid = 0): GResponse
  {
    $vid = 57;
    // 1
    if (!$req->has($paraname)) {
      return $this->respond_arghas((new Msg(1, $vid))->getMsgid(), $paralabel);
    }
    $rules = [
      $paraname => [
        'bail',
        // 2
        'required',
        // 3
        'string',
        // 4
        'size:1',
        // 5
        'in:y,n',

      ],
    ];
    $messages = [
      $paraname . '.required' => (new Msg(2, $vid, Article::fulltableid(), '参数（:attribute）必须非空！'))->getFailmsg(),
      $paraname . '.string' => (new Msg(3, $vid, Article::fulltableid(), '参数（:attribute）必须是字符串！'))->getFailmsg(),
      $paraname . '.size' => (new Msg(4, $vid, Article::fulltableid(), '参数（:attribute）长度必须是1！'))->getFailmsg(),
      $paraname . '.in' => (new Msg(5, $vid, Article::fulltableid(), '参数（:attribute）取值不合法！'))->getFailmsg(),
    ];
    $attributes = [
      $paraname => $paralabel,
    ];
    $validator = Validator::make($req->all(), $rules, $messages, $attributes);
    if ($validator->fails()) {
      return $this->respond_validate($validator->errors());
    }

    // 通过验证
    return $this->respond_success(0, $paralabel . '合法！');
  }
}
