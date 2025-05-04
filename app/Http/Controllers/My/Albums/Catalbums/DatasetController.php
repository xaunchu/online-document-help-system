<?php

namespace App\Http\Controllers\My\Albums\Catalbums;

use App\Http\Controllers\My\Albums\ModuleMyAlbumsController;
use Illuminate\Http\Request;
use App\Models\Category;
use App\Models\Artclick;
use App\Models\Artcomment;
use App\Models\Artfavorite;
use App\Models\Article;
use App\Models\Artlike;
use stdClass;
use GResponse;
use Illuminate\Database\Query\JoinClause;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;


class DatasetController extends ModuleMyAlbumsController
{
  public function __construct()
  {
    parent::__construct(102, '分类树Grid');
  }

  public function action(Request $req): Response
  {
    // 获取所有可用的 album 类型分类
    // 在获取分类时，预加载 articles 和 articles.creator
    $categories = Category::with([
      'articles.creator',
      'articles' => function ($query) {
        $query->withCount(['likes', 'favorites', 'clicks']);
      }
    ])
      ->where('isenable', 'y')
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

    // 将所有分类按 id 作为 key，方便后续查找
    $categoriesById = $categories->keyBy('id');

    // 扁平化数据集合，供 treegrid 使用
    $flatItems = [];

    // 递归函数：将分类及其下的文章和子分类以扁平化的方式添加到 flatItems 中
    $addCategoryFlat = function ($category) use (&$addCategoryFlat, &$flatItems, $userAlbums, $categoriesById) {
      $catItem = new stdClass();
      $catItem->id = 'cat_' . $category->id;
      $catItem->type = 'album';
      $catItem->value = $category->name;
      $catItem->myalbums = in_array($category->id, $userAlbums) ? 1 : 0;
      // 如果存在上级分类，则设置 parent，否则为 null（顶级分类）
      $catItem->parent = $category->fid ? 'cat_' . $category->fid : null;
      $flatItems[] = $catItem;

      foreach ($category->articles as $article) {
        $articleItem = new \stdClass();
        $articleItem->id = 'art_' . $article->id . '_' . $category->id;
        $articleItem->type = 'article';
        $articleItem->value = $article->title;
        $articleItem->modifytime = $article->modifytime;
        $articleItem->realname = $article->creator ? $article->creator->realname : '';
        $articleItem->clicks = $article->clicks_count ?? 0;
        $articleItem->likes = $article->likes_count ?? 0;
        $articleItem->favorites = $article->favorites_count ?? 0;
        $articleItem->parent = $catItem->id;
        $flatItems[] = $articleItem;
      }


      // 递归处理子分类
      foreach ($categoriesById as $childCategory) {
        if ($childCategory->fid == $category->id) {
          $addCategoryFlat($childCategory);
        }
      }
    };

    // 遍历所有顶级分类（fid 为空）
    foreach ($categoriesById as $category) {
      if (empty($category->fid)) {
        $addCategoryFlat($category);
      }
    }


    if ($req->has('selected_id')) {
      $selectedId = $req->input('selected_id');
      $selectedItem = null;
      // 在扁平化数据中查找传入的节点
      foreach ($flatItems as $item) {
        if ($item->id === $selectedId) {
          $selectedItem = $item;
          break;
        }
      }
      if ($selectedItem) {
        // 构建一个以 id 为 key 的映射
        $flatItemsById = [];
        foreach ($flatItems as $item) {
          $flatItemsById[$item->id] = $item;
        }
        // 从当前节点开始向上查找，直到没有父节点为止
        $rootId = $selectedId;
        while (isset($flatItemsById[$rootId]) && !empty($flatItemsById[$rootId]->parent)) {
          $rootId = $flatItemsById[$rootId]->parent;
        }

        // 构造 parent => 子项 的映射
        $childrenMap = [];
        foreach ($flatItems as $item) {
          if (isset($item->parent) && !empty($item->parent)) {
            $childrenMap[$item->parent][] = $item->id;
          }
        }
        // 递归查找所有后代 id
        $descendantIds = [];
        $collectDescendants = function ($id) use (&$collectDescendants, $childrenMap, &$descendantIds) {
          if (isset($childrenMap[$id])) {
            foreach ($childrenMap[$id] as $childId) {
              $descendantIds[] = $childId;
              $collectDescendants($childId);
            }
          }
        };
        // 包含根节点
        $descendantIds[] = $rootId;
        $collectDescendants($rootId);
        // 过滤 flatItems，仅保留根节点及其所有后代（即完整树）
        $flatItems = array_filter($flatItems, function ($item) use ($descendantIds) {
          return in_array($item->id, $descendantIds);
        });
        $flatItems = array_values($flatItems);
      }
    }


    // 对数据进行处理：如果是根节点，则不返回 parent 字段
    foreach ($flatItems as $item) {
      if (empty($item->parent)) {
        unset($item->parent);
      }
    }

    // 返回结果
    if (!empty($flatItems)) {
      return $this->respond_success(200, '获取分类树Grid数据成功，且非空！', [
        'categories' => $flatItems,
      ])();
    } else {
      return $this->respond_warning(201, '获取分类树Grid数据成功，且为空！')();
    }
  }
}
