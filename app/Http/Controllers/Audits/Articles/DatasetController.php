<?php

namespace App\Http\Controllers\Audits\Articles;

use App\Http\Controllers\Audits\ModuleAuditsController;
use App\Models\Article;
use GResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class DatasetController extends ModuleAuditsController
{
  public function __construct()
  {
    parent::__construct(102, '待审批文章列表');
  }

  private function action_validate(Request $req): GResponse
  {
    // 通过验证
    return $this->respond_success(0, '通过验证！');
  }
  public function action(Request $req): Response
  {
    // <200
    $gres = $this->action_validate($req);
    if (!$gres->issuccess()) return $gres();

    // >=200
    $articles = Article::where([
      ['isdeleted', 'n'],
    ])->orderByDesc('modifytime')
      ->get();
    return $this->respond_success(
      200,
      '获取待审批文章成功！',
      [
        'articles' => $articles,
      ]
    )();
  }
}
