<?php

namespace App\Http\Controllers\My\Albums\Catarticles;

use App\Http\Controllers\My\Albums\ModuleMyAlbumsController;
use Illuminate\Http\Request;
use App\Models\Catarticle;
use GResponse;
use Illuminate\Http\Response;

class DeleteController extends ModuleMyAlbumsController
{
  public function __construct()
  {
    parent::__construct(202, '删除文集中的文章');
  }

  // Fcn1: action(categoryid, articleid)
  public function action(Request $req): Response
  {
    if (!$req->has('categoryid') || !$req->has('articleid')) {
      return $this->respond_error(101, '缺少必要参数！')();
    }
    $catarticle = Catarticle::where('categoryid', $req->categoryid)
      ->where('articleid', $req->articleid)
      ->first();
    if (!$catarticle) {
      return $this->respond_warning(102, '关联记录不存在！')();
    }
    if ($catarticle->delete()) {
      return $this->respond_success(
        200,
        '删除文章成功！',
        ['delete' => true]
      )();
    } else {
      return $this->respond_error(201, '删除文章失败！')();
    }
  }
}
