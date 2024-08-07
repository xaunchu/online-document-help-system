<?php

namespace App\Http\Controllers\Audits\Articles;

use App\Http\Controllers\Audits\ModuleAuditsController;
use App\Models\Artaudit;
use App\Models\Article;
use App\Models\Catarticle;
use GResponse;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class DatasetController extends ModuleAuditsController
{
  public function __construct()
  {
    parent::__construct(101, '待审批文章列表');
  }

  private function action_validate(Request $req): GResponse
  {

    // 101[error]您不是文章审核员，无权查看待审核文章列表！

    // status
    if ($req->has('status') && in_array($req->status, ['applied', 'confirmed', 'rejected', 'reediting', 'all'])) {
      $status  = $req->status;
    } else {
      $status = 'applied';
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
    $articles = Article::from('articles AS a')
      ->leftJoin('users AS u', 'a.adminuid', '=', 'u.id')
      ->when($status != 'all', function (Builder $query) use ($status) {
        $query->where('a.status', $status);
      })->where([
        ['u.tagid', Auth::user()->tagid],
        ['a.isdeleted', 'n'],
      ])->whereNotIn(
        'a.id',
        Catarticle::from('catarticles AS ca')
          ->leftJoin('categories AS c', 'ca.categoryid', '=', 'c.id')
          ->where('c.type', 'guided')
          ->distinct()
          ->get('ca.articleid')
          ->pluck('articleid')
      )->where(function (Builder $query) {
        $query->where('a.auditoruid', Auth::id())
          ->orWhere(function (Builder $qry) {
            $qry->whereNull('a.auditoruid')
              ->where('a.status', 'applied');
          })->orWhereIn(
            'a.id',
            Artaudit::where('creatoruuid', Auth::user()->uuid)
              ->whereIn('status', ['confirmed', 'rejected', 'reediting'])
              ->distinct()
              ->get('articleid')
              ->pluck('articleid')
          );
      });
    querykeywords($articles, ['a.title', 'a.content', 'a.adminuid', 'u.name', 'u.realname'], $req->keywords);
    $articles = $articles->orderByDesc('modifytime')
      ->get([
        'a.id',
        'a.title',
        'a.status',
        'a.modifytime',
        'a.adminuid',
        'u.name AS adminname',
        'u.realname AS adminrealname',
        'u.tagzhname',
      ])->each(function ($article) {
        $article->statusname = Article::statuses[$article->status];
      });
    return $this->respond_success(
      200,
      '获取待审批文章成功！',
      [
        'articles' => $articles,
      ]
    )();
  }
}
