<?php

namespace App\Http\Controllers\My\Albums\CatAlbums;

use App\Http\Controllers\My\Albums\ModuleMyAlbumsController;
use Illuminate\Http\Request;
use App\Models\Catarticle;
use App\Models\Category;
use App\Models\Article;
use App\Models\Groupuser;
use GResponse;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\URL;

class DatasetController extends ModuleMyAlbumsController
{
  public function __construct()
  {
    parent::__construct(101, '分类树');
  }
  private function action_validate(Request $req): GResponse
  {
    // 101[error]您不是文集助手，无权查看文集分类树！
    // if (
    //   Groupuser::from('groupusers AS gu')
    //   ->leftJoin('groups AS g', 'gu.groupid', '=', 'g.id')
    //   ->leftJoin('grouproles AS gr', 'g.roleid', '=', 'gr.id')
    //   ->where([
    //     ['gu.uid', Auth::id()],
    //     ['gr.genre', 'general'],
    //     ['gr.name', 'album'],
    //   ])->doesntExist()
    // ) {
    //   return $this->respond_error(101, '您不是文集助手，无权查看文集分类树');
    // }
    // // categoryid
    // $gres = $this->validate_($req);

    // 通过验证
    return $this->respond_success(0, '通过验证！');
  }
  public function action(Request $req): Response
  {
    // <200
    $gres = $this->action_validate($req);
    if (!$gres->issuccess()) return $gres();
    // >=200
    $categories = Category::from('categories as c')
      ->leftJoin('catarticles as ca', 'ca.categoryid', '=', 'c.id')
      ->where([
        ['c.type', 'album'],
        //['c.fid', $req->catgoryid]
      ])
      ->select([
        'ca.id',
        'c.id as categoryid',
        'c.fid',
        'c.name',
      ])

      ->get();
    // if ($category->isNotEmpty()) {
    return $this->respond_success(
      200,
      '获取分类树成功，且非空！',
      [
        $categories->map(function ($category) {
          return [
            'id' => $category->id,
            //'fid' => $category->fid,
            'title' => $category->name,
            'myalbums' => optional($category->myalbums)->count(),
            'items' => null,
          ];
        }),
      ]
    )();
    // } else {
    //   return $this->respond_warning(101, '获取分类树成功，但为空！')();
    // }
  }
}
