<?php

namespace App\Http\Controllers\My\Albums\Categories;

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
use stdClass;

class DatasetController extends ModuleMyAlbumsController
{
  public function __construct()
  {
    parent::__construct(101, '分类树');
  }
  private function action_validate(Request $req): GResponse
  {
    //categoryid
    return $this->respond_success(0, '通过验证！');
  }
  public function action(Request $req): Response
  {
    $categories = Category::where('isenable', 'y')->where('type', 'album')->orderBy('rank')->get();

    // 获取当前用户的文集数量
    $userId = auth()->id();
    $userAlbums = Category::where('type', 'album')
      ->whereIn('id', function ($query) use ($userId) {
        $query->select('categoryid')
          ->from('catarticles')
          ->join('articles', 'catarticles.articleid', '=', 'articles.id')
          ->where([
            ['articles.creatoruuid', $userId],
            ['categories.type', 'album'],
          ]);
      })
      ->pluck('id')
      ->toArray();

    // 递归构建分类树
    $categories = $categories->pluck('id')->combine($categories);
    function buildTree($category, $categories, $userAlbums)
    {
      $item = new stdClass();
      $item->id = $category->id;
      $item->type = 'category'; // 明确类型标识
      if (!empty($category->fid)) $item->parent = $category->fid;
      $item->value = $category->name;
      $item->myalbums = in_array($category->id, $userAlbums) ? 1 : 0;
      $item->items = collect(); // 改用集合存储混合数据

      // 先添加文章（平铺到items中）
      foreach ($category->articles as $article) {
        $a = new stdClass();
        $a->id = $article->id;
        $a->type = 'article'; // 类型标识
        $a->value = $article->title;
        $a->parent = $category->id; // 显示父级ID
        $item->items->push($a);
      }

      // 再添加子分类（保持递归）
      foreach ($categories as $cat) {
        if ($cat->fid == $category->id) {
          $child = buildTree($cat, $categories, $userAlbums);
          $item->myalbums += $child->myalbums;
          $item->items->push($child);
        }
      }

      return $item;
    }

    // 构建最终树结构
    $tree = $categories->filter(
      fn($cat) => empty($cat->fid)
    )->map(
      fn($cat) => buildTree($cat, $categories, $userAlbums)
    )->values();


    if ($tree->isNotEmpty()) {
      return $this->respond_success(200, '获取分类树成功，且非空！', [
        'categories' => $tree,
      ])();
    } else {
      return $this->respond_warning(201, '获取分类树成功，且为空！')();
    }
  }
}
