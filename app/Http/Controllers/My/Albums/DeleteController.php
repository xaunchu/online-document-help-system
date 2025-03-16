<?php

namespace App\Http\Controllers\My\Albums;

use App\Http\Controllers\My\Albums\ModuleMyAlbumsController;
use Illuminate\Http\Request;
use App\Models\Category;
use App\Models\Catarticle;
use GResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;

class DeleteController extends ModuleMyAlbumsController
{
  public function __construct()
  {
    parent::__construct(132, '添加文集');
  }
  public function action(Request $req): Response
  {
    $category = Category::find($req->categoryid);
    if (!$category) {
      return $this->respond_warning(102, '目标文集不存在！')();
    }
    Catarticle::where('categoryid', $category->id)->delete();

    // 删除文集记录
    if ($category->delete()) {
      return $this->respond_success(
        200,
        '删除文集成功！',
        ['deleted_category_id' => 'cat_' . $category->id]
      )();
    } else {
      return $this->respond_error(201, '删除文集失败！')();
    }
  }
}
