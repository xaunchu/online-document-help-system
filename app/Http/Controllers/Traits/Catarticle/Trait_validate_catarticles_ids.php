<?php

namespace App\Http\Controllers\Traits\Catarticle;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use App\Http\Controllers\Traits\Trait_common;
use App\Models\Catarticle;
use GResponse;
use Msg;


trait Trait_validate_catarticles_ids
{
  use Trait_common;
  protected function validate_catarticles_ids(Request $req, string $paraname = 'catarticleids', string $paralabel = '文章类别编号集'): GResponse
  {
    $vid = 71;
    // 1
    if (!$req->has($paraname)) {
      return $this->respond_arghas((new Msg(1, $vid, Catarticle::fulltableid()))->getMsgid(), $paralabel);
    }
    $rules = [
      $paraname => [
        'bail',
        // 2
        'required',
        // 3
        'array',
        function ($attribute, array $catarticleids, $fail) use ($vid) {
          $catarticleids = collect($catarticleids);
          // 4
          if (!$catarticleids->every(function ($catarticleid) {
            return is_int($catarticleid);
          })) {
            $fail((new Msg(4, $vid, Catarticle::fulltableid(), '所有文章编号都必须是整数！'))->getFailmsg());
            return;
          }
        }
      ],
    ];

    $messages = [
      $paraname . '.required' => (new Msg(2, $vid, Catarticle::fulltableid(), '参数（:attribute）必须非空！'))->getFailmsg(),
      $paraname . '.array' => (new Msg(3, $vid, Catarticle::fulltableid(), '参数（:attribute）必须是数组！'))->getFailmsg(),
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
