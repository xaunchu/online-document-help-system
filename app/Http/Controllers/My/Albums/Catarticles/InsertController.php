<?php

namespace App\Http\Controllers\My\Albums\CatArticles;

use App\Http\Controllers\My\Albums\ModuleMyAlbumsController;
use Illuminate\Http\Request;
use App\Models\Category;
use App\Models\Article;
use App\Models\Catarticle;
use GResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;

class InsertController extends ModuleMyAlbumsController
{
  public function __construct()
  {
    parent::__construct(201, '添加文章到文集');
  }

  private function common_validate(Request $req): GResponse
  {
    return $this->respond_success(0, '通过验证！');
  }

  // Fcn1: can(categoryid, articleid)
  public function can(Request $req): Response
  {
    $gres = $this->common_validate($req);
    if (!$gres->issuccess()) return $gres();
    return $this->respond_success(
      200,
      '有权向文集中添加文章！',
      ['can' => true]
    )();
  }

  // Fcn2: form(categoryid, articleid)
  public function form(Request $req): Response
  {
    $gres = $this->common_validate($req);
    if (!$gres->issuccess()) return $gres();
    $category = Category::find($req->categoryid);
    if (!$category) return $this->respond_warning(101, '文集不存在！')();
    $article = Article::find($req->articleid);
    if (!$article) return $this->respond_warning(102, '文章不存在！')();
    return $this->respond_success(
      200,
      '获取向文集中添加文章的表单成功！',
      ['form' => true]
    )();
  }

  // Fcn3: action(categoryid, articleid)
  public function action(Request $req): Response
  {
    $gres = $this->common_validate($req);
    if (!$gres->issuccess()) {
      return $gres();
    }

    // 检查文章是否存在
    $article = Article::find($req->articleid);
    if (!$article) {
      return $this->respond_warning(102, '文章不存在！')();
    }
    // 检查文集是否存在
    $category = Category::find($req->categoryid);
    if (!$category) {
      return $this->respond_warning(101, '文集不存在！')();
    }

    // 检查关联记录是否已存在
    $existing = Catarticle::where('categoryid', $req->categoryid)
      ->where('articleid', $req->articleid)
      ->first();
    if ($existing) {
      return $this->respond_warning(103, '该文章已存在于此文集中！')();
    }

    // 计算当前文集下的最大排序值
    $maxRank = Catarticle::where('categoryid', $req->categoryid)->max('rank');
    $rank = is_null($maxRank) ? 0 : $maxRank + 1;

    // 创建关联记录
    $catarticle = new Catarticle();
    $catarticle->categoryid = $category->id;
    $catarticle->articleid = $article->id;
    $catarticle->createtime = time();
    $catarticle->rank = $rank;

    if ($catarticle->save()) {
      return $this->respond_success(
        200,
        '添加文章成功！',
        [
          'catarticle' => [
            'id'         => $catarticle->id,
            'categoryid' => $catarticle->categoryid,
            'articleid'  => $catarticle->articleid,
            'createtime' => $catarticle->createtime,
            'rank'       => $catarticle->rank,
          ],
        ]
      )();
    } else {
      return $this->respond_error(201, '添加文章失败！')();
    }
  }
}
