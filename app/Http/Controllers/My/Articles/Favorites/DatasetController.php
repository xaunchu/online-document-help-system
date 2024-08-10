<?php

namespace App\Http\Controllers\My\Articles\Favorites;

use App\Http\Controllers\My\Articles\ModuleMyArticlesController;
use Illuminate\Http\Request;
use App\Models\Artfavorite;
use GResponse;
use Illuminate\Http\Response;

class DatasetController extends ModuleMyArticlesController
{
  public function __construct()
  {
    parent::__construct(701, '文章收藏数据');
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
    $favorites = Artfavorite::from('artfavorites AS al')
      ->leftJoin('users AS u', 'al.creatoruuid', '=', 'u.uuid')
      ->where('articleid', $req->articleid);
    $favorites =  querykeywords($favorites, ['u.realname'], $req->keywords)
      ->orderByDesc('al.createtime')
      ->distinct()
      ->get([
        'al.id',
        'u.realname',
        'al.createtime',
      ]);
    if ($favorites->isNotEmpty()) {
      return $this->respond_success(
        200,
        '获取文章点赞列表成功，且非空！',
        [
          "favorites" => $favorites,
        ]
      )();
    } else {
      return $this->respond_warning(201, '获取文章点赞列表成功，但为空！')();
    }
  }
}
