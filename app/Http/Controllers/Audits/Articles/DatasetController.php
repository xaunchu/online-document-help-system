<?php

namespace App\Http\Controllers\Audits\Articles;

use App\Http\Controllers\Audits\ModuleAuditsController;
use App\Models\Artaudit;
use App\Models\Article;
use App\Models\Catarticle;
use App\Models\Groupuser;
use GResponse;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;

class DatasetController extends ModuleAuditsController
{
  public function __construct()
  {
    parent::__construct(101, '待审批文章列表');
  }

  private function action_validate(Request $req): GResponse
  {
    // 101[error]您不是文章审核员，无权查看待审核文章列表！
    if (
      Groupuser::from('groupusers AS gu')
      ->leftJoin('groups AS g', 'gu.groupid', '=', 'g.id')
      ->leftJoin('grouproles AS gr', 'g.roleid', '=', 'gr.id')
      ->where([
        ['gu.uid', Auth::id()],
        ['gr.genre', 'general'],
        ['gr.name', 'audit'],
      ])->doesntExist()
    ) {
      return $this->respond_error(101, '您不是文章审核员，无权查看待审核文章列表！');
    }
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
      // 1.选择查看不同状态下的文章
      //   all:applied,confirmed,rejected,reediting  （注：不可查看编辑状态editing的文章）
      //   其他：只查看以上单个状态的文章
      ->when(
        $status == 'all',
        function (Builder $query) { // 查看所有时
          $query->whereIn('a.status', ['applied', 'confirmed', 'rejected', 'reediting']);
        },
        function (Builder $query) use ($status) { // 只查看具体的状态
          $query->where('a.status', $status);
        }
      )
      // 2.必须是本单位未删除的文章
      ->where([
        ['u.tagid', Auth::user()->tagid],
        ['a.isdeleted', 'n'],
      ])
      // 3.必须来自以下之一的文章
      ->where(function (Builder $query) {
        $query
          // 3.1 指定我来审核的文章
          ->where('a.auditoruid', Auth::id())
          // 3.2 未指定审核员，且状态是待审核的文章
          ->orWhere(function (Builder $qry) {
            $qry->whereNull('a.auditoruid')
              ->where('a.status', 'applied');
          })
          // 3.3 我曾经审核过的文章
          ->orWhereIn(
            'a.id',
            Artaudit::where('creatoruuid', Auth::user()->uuid)
              ->whereIn('status', ['confirmed', 'rejected', 'reediting'])
              ->distinct()
              ->get('articleid')
              ->pluck('articleid')
          );
      })
      // 4.必须排除约稿文集中的文章
      ->whereNotIn(
        'a.id',
        Catarticle::from('catarticles AS ca')
          ->leftJoin('categories AS c', 'ca.categoryid', '=', 'c.id')
          ->where('c.type', 'guided')
          ->distinct()
          ->get('ca.articleid')
          ->pluck('articleid')
      );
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
