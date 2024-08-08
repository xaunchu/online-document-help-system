<?php

namespace App\Http\Controllers\My\Articles;

use Illuminate\Http\Request;
use App\Models\Article;
use GResponse;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;

class DatasetController extends ModuleMyArticlesController
{
  public function __construct()
  {
    parent::__construct(101, '我的文章');
  }
  private function action_validate(Request $req): GResponse
  {
    // status 
    if (!$req->has('status') || !in_array($req->status, ['editing', 'applied', 'confirmed', 'rejected', 'reediting', 'all'])) {
      $status = 'all';
    } else {
      $status = $req->status;
    }

    // keywords
    $gres = $this->validate_misc_keywords($req);
    if (!$gres->issuccess()) return $gres;

    // 通过验证
    return $this
      ->respond_success(0, '通过验证！')
      ->setLoad('status', $status);
  }
  public function action(Request $req): Response
  {
    // <200
    $gres = $this->action_validate($req);
    if (!$gres->issuccess()) return $gres();

    // >=200
    $status = $gres->getLoad('status');
    $articles = Article::where([
      ['isdeleted', 'n'],
      ['adminuid', Auth::id()],
    ])->when(
      $gres->getLoad('status') != 'all',
      function (Builder $query) use ($status) {
        $query->where('status', $status);
      }
    );
    $articles = querykeywords($articles, ['title', 'content'], $req->keywords)
      ->orderByDesc('modifytime')
      ->get([
        'id',
        'title',
        'status',
        'createtime',
        'modifytime',
      ])->each(function (Article $article) {
        $article->statusname = Article::statuses[$article->status];
      });

    if ($articles->isNotEmpty()) {
      return $this->respond_success(
        200,
        '获取我的文章列表成功，且非空！',
        [
          "articles" => $articles,
        ]
      )();
    } else {
      return $this->respond_warning(201, '获取我的文章列表成功，但为空！')();
    }
  }
}
