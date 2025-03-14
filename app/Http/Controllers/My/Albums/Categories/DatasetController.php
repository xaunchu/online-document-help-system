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
    // 验证逻辑（如有需要）
    return $this->respond_success(0, '通过验证！');
  }

  public function action(Request $req): Response
  {
    // 取出所有可用的 album 类型分类
    $categories = Category::where('isenable', 'y')
      ->where('type', 'album')
      ->orderBy('rank')
      ->get();

    // 获取当前用户对应的文集列表（由用户创建的文集）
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

    // 将分类集合构建成以 id 为 key 的集合
    $categories = $categories->pluck('id')->combine($categories);

    // 定义递归函数，用于构造分类树
    $buildTree = function ($category, $categories, $userAlbums) use (&$buildTree) {
      $item = new stdClass();
      // 为分类节点添加前缀，保证全局唯一性
      $item->id = 'cat_' . $category->id;
      $item->type = 'category';
      if (!empty($category->fid)) {
        $item->parent = 'cat_' . $category->fid;
      }
      $item->value = $category->name;
      $item->myalbums = in_array($category->id, $userAlbums) ? 1 : 0;
      $item->items = collect();

      // 处理当前分类下的文章，生成复合键保证唯一性
      foreach ($category->articles as $article) {
        $a = new stdClass();
        $a->id = 'art_' . $article->id . '_' . $category->id;
        $a->type = 'article';
        $a->value = $article->title;
        $a->parent = $item->id;
        $a->content = $article->content;
        $item->items->push($a);
      }

      // 递归处理子分类
      foreach ($categories as $cat) {
        if ($cat->fid == $category->id) {
          $child = $buildTree($cat, $categories, $userAlbums);
          $item->myalbums += $child->myalbums;
          $item->items->push($child);
        }
      }

      return $item;
    };

    // 构造所有顶级分类（fid 为空）的树
    $tree = $categories->filter(function ($cat) {
      return empty($cat->fid);
    })->map(function ($cat) use ($buildTree, $categories, $userAlbums) {
      return $buildTree($cat, $categories, $userAlbums);
    })->values();

    // 定义辅助函数，递归查找当前树中是否包含指定节点 id
    $nodeContains = function ($node, $selected_id) use (&$nodeContains) {
      if ($node->id === $selected_id) {
        return true;
      }
      if (isset($node->items) && $node->items->isNotEmpty()) {
        foreach ($node->items as $child) {
          if ($nodeContains($child, $selected_id)) {
            return true;
          }
        }
      }
      return false;
    };

    // 如果请求中传入了 selected_id，则查找该节点所在的根节点，并只返回该子树
    if ($req->has('selected_id')) {
      $selected_id = $req->input('selected_id');
      $found = null;
      foreach ($tree as $root) {
        if ($nodeContains($root, $selected_id)) {
          $found = $root;
          break;
        }
      }
      if ($found) {
        return $this->respond_success(200, '获取文集根节点成功！', [
          'categories' => [$found],
        ])();
      } else {
        return $this->respond_warning(202, '没有找到对应的文集根节点！')();
      }
    }

    // 返回完整的分类树
    if ($tree->isNotEmpty()) {
      return $this->respond_success(200, '获取分类树成功，且非空！', [
        'categories' => $tree,
      ])();
    } else {
      return $this->respond_warning(201, '获取分类树成功，且为空！')();
    }
  }
}
