<?php

namespace App\Http\Controllers\Dashboard\Articles;

use App\Http\Controllers\Dashboard\ModuleDashboardController;
use App\Models\Artclick;
use App\Models\Artcomment;
use App\Models\Artfavorite;
use App\Models\Article;
use App\Models\Artlike;
use GResponse;
use Illuminate\Database\Query\JoinClause;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;

class DatasetController extends ModuleDashboardController
{
  public function __construct()
  {
    parent::__construct(101, '文章列表');
  }
  private function action_validate(Request $req): GResponse
  {
    // sortby
    if (
      !$req->has('sortby') || // 未传入排序字段
      !in_array($req->sortby, ['latest', 'clicks', 'comments', 'favorites', 'likes']) // 非法排序字段
    ) {
      $sortby = 'latest';
    } else {
      $sortby = $req->sortby;
    }

    // keywords
    $gres = $this->validate_misc_keywords($req);
    if (!$gres->issuccess()) return $gres;

    // 通过验证
    return $this
      ->respond_success(0, '通过验证！')
      ->setLoad('sortby', $sortby);
  }
  public function action(Request $req): Response
  {
    // <200
    $gres = $this->action_validate($req);
    if (!$gres->issuccess()) return $gres();

    // >=200
    $articles = Article::from('articles AS a')
      ->leftJoin('users AS u', 'a.adminuid', '=', 'u.id')
      ->where([
        ['isdeleted', 'n'],
        ['status', 'confirmed'],
      ]);
    switch ($gres->getLoad('sortby')) {
      case "clicks":
        $subQry = Artclick::select([
          'articleid',
          DB::raw('COUNT(id) AS n'),
        ])->groupBy('articleid');
        $articles = $articles
          ->orderByDesc('a.plainclicks');
        break;
      case "comments":
        $subQry = Artcomment::select([
          'articleid',
          DB::raw('COUNT(id) AS n'),
        ])->groupBy('articleid');
        $articles = $articles
          ->orderByDesc('sub.n');
        break;
      case "favorites":
        $subQry = Artfavorite::select([
          'articleid',
          DB::raw('COUNT(id) AS n'),
        ])->groupBy('articleid');
        $articles = $articles
          ->orderByDesc('sub.n');
        break;
      case "likes":
        $subQry = Artlike::select([
          'articleid',
          DB::raw('COUNT(id) AS n'),
        ])->groupBy('articleid');
        $articles = $articles
          ->orderByDesc('sub.n');
        break;
      default:
        $articles = $articles
          ->select('a.id', 'a.title', 'a.modifytime', 'u.realname')
          ->orderByDesc('a.modifytime');
    }
    if (in_array($gres->getLoad('sortby'), ['clicks', 'comments', 'favorites', 'likes'])) {
      $articles = $articles->leftJoinSub($subQry, 'sub', function (JoinClause $join) {
        $join->on('a.id', '=', 'sub.articleid');
      });
      switch ($gres->getLoad('sortby')) {
        case "clicks":
          $articles = $articles->select('a.id', 'a.title', 'a.modifytime', 'u.realname', 'a.plainclicks', 'sub.n AS clicks');
          break;
        case "comments":
          $articles = $articles->select('a.id', 'a.title', 'a.modifytime', 'u.realname', 'sub.n AS comments');
          break;
        case "favorites":
          $articles = $articles->select('a.id', 'a.title', 'a.modifytime', 'u.realname', 'sub.n AS favorites');
          break;
        case "likes":
          $articles = $articles->select('a.id', 'a.title', 'a.modifytime', 'u.realname', 'sub.n AS likes');
          break;
      }
    }
    $articles = querykeywords($articles, ['a.title', 'a.content', 'u.realname'], $req->keywords)
      // ->limit(100)
      ->get();
    return $this->respond_success(
      200,
      '获取文章成功！',
      [
        'articles' => $articles,
      ]
    )();
  }
}
