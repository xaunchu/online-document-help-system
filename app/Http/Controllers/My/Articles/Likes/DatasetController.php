<?php

namespace App\Http\Controllers\My\Articles\Likes;

use App\Http\Controllers\My\Articles\ModuleMyArticlesController;
use Illuminate\Http\Request;
use App\Models\Artlike;
use GResponse;
use Illuminate\Http\Response;

class DatasetController extends ModuleMyArticlesController
{
  public function __construct()
  {
    parent::__construct(601, '文章点赞数据');
  }
  private function action_validate(Request $req): GResponse
  {
    // articleid

    // keywords
    $gres = $this->validate_misc_keywords($req);
    if (!$gres->issuccess()) return $gres;

    // 通过验证
    return $this->respond_success(0, '通过验证！');
  }
  public function action(Request $req): Response
  {
    // <200
    $gres = $this->action_validate($req);
    if (!$gres->issuccess()) return $gres();

    // >=200
    $likes = Artlike::from('artlikes AS al')
      ->leftJoin('users AS u', 'al.creatoruuid', '=', 'u.uuid')
      ->where('articleid', $req->articleid);
    $likes =  querykeywords($likes, ['u.realname'], $req->keywords)
      ->orderByDesc('al.createtime')
      ->distinct()
      ->get([
        'al.id',
        'u.realname',
        'al.createtime',
      ]);
    if ($likes->isNotEmpty()) {
      return $this->respond_success(
        200,
        '获取文章点赞列表成功，且非空！',
        [
          "likes" => $likes,
        ]
      )();
    } else {
      return $this->respond_warning(201, '获取文章点赞列表成功，但为空！')();
    }
  }
}
