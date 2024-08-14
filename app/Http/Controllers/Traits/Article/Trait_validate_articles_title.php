<?php

namespace App\Http\Controllers\Traits\Article;

use App\Http\Controllers\Traits\Trait_common;
use App\Models\Article;
use GResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Msg;

trait Trait_validate_articles_title
{
  use Trait_common;
  protected function validate_articles_title(Request $req, string $paraname = 'title', string $paralabel = '文章标题'): GResponse
  {
    $vid = 52;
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
        'string',
        // 4
        'between:1,255',
      ],
    ];
    $messages = [
      $paraname . '.required' => (new Msg(2, $vid, Article::fulltableid(), '参数（:attribute）必须非空！'))->getFailmsg(),
      $paraname . '.string' => (new Msg(3, $vid, Article::fulltableid(), '参数（:attribute）必须是字符串！'))->getFailmsg(),
      $paraname . '.between' => (new Msg(4, $vid, Article::fulltableid(), '参数（:attribute）长度必须是1-255！'))->getFailmsg(),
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
