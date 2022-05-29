<?php

namespace App\Http\Controllers;

use App\Models\Groupuser;
use App\Models\Article;
use App\Models\Artclick;
use App\Models\Artlike;
use App\Models\Category;
use App\Models\User;
use Exception;
use Barryvdh\Debugbar\Facades\Debugbar;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use SebastianBergmann\Type\TypeName;

function findsubCategories(int $categoryid, bool $includeself=true){
    $subcategories = new Collection();
    if($includeself){
        $subcategories->push($categoryid);
    }
    $subids = DB::table('categories', 'cat')
    ->Where('cat.fid', $categoryid)
    ->pluck('id');
    foreach($subids as $subid){
        if($subid!=null){
            findsubCategories($subid);
            $subcategories->push($subid);
        }
    }
    return $subcategories;
}
class ArticleController extends Controller
{
    public function article(Request $request)
    {
        try{
            // 获取文章
            $articleid = $request->articleid;
            $article = Article::find($articleid);
            $author = User::whereUuid($article->creatoruuid)->first()['realname'];
            $title = $article->title;
            $contentOrigin = $article->content;
            $createtime = $article->createtime;
            $modifytime = $article->modifytime;
            // 获取类别 todo: 多类别
            if($article->category->where("type", "category")->count()==0){
                $category = null;
            }else{
                $category = $article->category->where("type", "category")->first()['name'];
            }
            // 获取点击数
            $clickNum = $article->click->count();
            // 获取点赞数
            $likeNum = $article->like->count();
            // 获取收藏数
            $favoriteNum = $article->collector->count();
            // 获取引用数
            $citeNum = $article->category->where("type", "album")->count();
            // 获取评论数
            $commentNum = $article->comment->count();
            // 获取图片路径
            $time = $article->createtime;
            $time_list = explode("-",$time);
            $year = $time_list[0];
            $month = $time_list[1];
            // $media_path = env('APP_URL').DIRECTORY_SEPARATOR."storage".DIRECTORY_SEPARATOR."media".DIRECTORY_SEPARATOR.$year.DIRECTORY_SEPARATOR.$month.DIRECTORY_SEPARATOR.$articleid.DIRECTORY_SEPARATOR;
            $media_path = url("storage".DIRECTORY_SEPARATOR."media".DIRECTORY_SEPARATOR.$year.DIRECTORY_SEPARATOR.$month.DIRECTORY_SEPARATOR.$articleid).DIRECTORY_SEPARATOR;
            $media_path = str_replace('\\', '/', $media_path);
            $content = str_replace('{MEDIALABEL}', $media_path, $contentOrigin);
            $content = str_replace('\\', '\\\\', $content);
            $success = true;
        } catch (Exception $e) {
            echo($e);
            $success = false;
        }
        return response([
            'msgid' => $success ? 201 : 200,
            'msg' => $success ? '获取文章成功！': '文章获取失败',
            'errs' => [],
            'data' => $success? [
                'id' => $articleid,
                'title' => $title,
                'author' => $author,
                "media_path" => $media_path,
                'contentOrigin' => $contentOrigin,
                'content' => $content,
                'category' => $category,
                'createtime' => $createtime,
                'modifytime' => $modifytime,
                'clickNum' => $clickNum,
                'likeNum' => $likeNum,
                'favoriteNum' => $favoriteNum,
                'citeNum' => $citeNum,
                'commentNum' => $commentNum,
            ]: []
        ]);
    }

    public function articles(Request $request)
    {
        // criteria：排序规则
        // createtime 根据创建时间排序，最新的最前
        // comprehensive 综合排序，需进一步指定规则
        // like 根据点赞数排序
        // click 根据点击数排序
        // comment 根据评论数排序
        // cite 根据引用数排序
        // todo分页Pagination
        $criteria = $request->criteria!=null? $request->criteria: "createtime";
        // 如果是排行榜单，则限制10条
        $isRank = $request->isRank!=null? $request->isRank: 0;
        $keywords = array_unique(explode(' ', $request->keywords));
        $articles = Article::with(['category'=>function($query){
            return $query->where('type', 'category');
        }, 'creator'])->withCount(['category as cite_count'=>function($query){
            return $query->where('type', 'album');
        }, 'like', 'click', 'comment', 'keyword'])
        ->where('isdeleted', 'n');

        foreach ($keywords as $keyword) {
            $keyword = trim($keyword);
            if ($keyword) {
                $articles = $articles->where(function ($query) use ($keyword) {
                    $query->where('title', 'LIKE', '%' . $keyword . '%');
                });
            }
        }
        switch($criteria){
            case "latest":
                $articles = $articles->orderByDesc('createtime')->orderByDesc('id');
                break;
            case "read":
                $articles = $articles->orderByDesc('click_count');
                break;
            case "like":
                $articles = $articles->orderByDesc('like_count');
                break;
            case "cite":
                $articles = $articles->orderByDesc('cite_count');
                break;
            case "comment":
                $articles = $articles->orderByDesc('comment_count');
                break;
            default:
                // $articles = $articles->orderByDesc('createtime')->orderByDesc('id');
                break;
        }
        if($isRank){
            $articles = $articles->limit(20)->get();
        }else{
            $articles = $articles->limit(100)->get();
        }
        return response([
            'msgid' => $articles->count() == 0 ? 201 : 200,
            'msg' => $articles->count() == 0 ? '没有匹配记录！' : '获取文章成功！',
            'errs' => [],
            'data' => $articles,
        ]);
    }

    // 类别树中使用
    public function datagridArticlesTree(Request $request)
    {
        // 验证
        // $res = $this->datagridArticlesTree_validate($request);
        // if ($res) {
        //     return $res;
        // }
        // 101.
        // if (!$request->has('keywords')) {
        //     return response([
        //         'msgid' => 101,
        //         'msg' => '未传入关键字参数！',
        //         'errs' => [],
        //         'data' => [],
        //     ]);
        // }
        // >=200
        $categoryid = $request->categoryid;
        if($categoryid == '0'){
            $articles = Article::whereDoesntHave('category', function ($query) {
                $query->where('type', '=', 'category');
            })->with(['category', 'creator'])->where('isdeleted', 'n')->get();
        }else{
            $articles = Category::find($categoryid)->article;
        }
        return response([
            'msgid' => $articles->count() == 0 ? 201 : 200,
            'msg' => $articles->count(),
            // 'msg' => $articles->count() == 0 ? '没有匹配记录！' : '获取文章数据成功！',
            'errs' => [],
            'data' => $articles,
        ]);
    }

    public function datagridMyarticles(Request $request)
    {
        // 验证
        // $res = $this->datagridMyarticles_validate($request);
        // if ($res) {
        //     return $res;
        // }
        // 101.
        $uids = Auth::user()->users()->pluck('uuid');

        // >=200
        $articles = Article::with(['category'=>function($query){
            $query->where('type', 'category');
        }, 'creator'])
        ->where('isdeleted', 'n')
        ->whereIn('creatoruuid', $uids)
        ->orderByDesc('modifytime')->get();

        return response([
            'msgid' => $articles->count() == 0 ? 201 : 200,
            'msg' => $articles->count() == 0 ? '没有匹配记录！' : '获取文章数据成功！',
            'errs' => [],
            'data' => $articles,
        ]);
    }

    public function datagridCollectarticles(Request $request)
    {
        // 验证
        // $res = $this->datagridMyarticles_validate($request);
        // if ($res) {
        //     return $res;
        // }
        // 101.
        // >=200
        // $articles = Article::with(['collector'=>function($query){
        //     $query->where('creatoruuid', Auth::user()->uuid);
        // }, 'creator'])
        // ->where('isdeleted', 'n')
        // ->has('creator')
        // ->orderByDesc('createtime')
        // ->get();
        $articles = Article::whereHas('collector', function ($query) {
            $query->where('creatoruuid', Auth::user()->uuid);
        })->get();

        // 返回数组，以便DataCollection.parse()方法调用
        // $articles = array_values($articles->where('collector', '!=', '[]')->all());
        $success = true;

        return response([
            'msgid' => $success ? 201 : 200,
            'msg' => $success == 0 ? '没有匹配记录！' : '获取文章数据成功！',
            'errs' => [],
            'data' => $articles,
        ]);
    }

    public function datagridArticles(Request $request)
    {
        // 验证
        // $res = $this->datagridMyarticles_validate($request);
        // if ($res) {
        //     return $res;
        // }
        // 101.
        $uids = Auth::user()->users()->pluck('uuid');

        // >=200
        // 我的文章
        $articles = Article::with(['category'=>function($query){
            $query->where('type', 'category');
        }, 'creator'])
        ->where('isdeleted', 'n')
        ->whereIn('creatoruuid', $uids)
        ->orderByDesc('modifytime')->get();
        $articles->each(function ($item, $key) {
            $item['isMine'] = true;
            return $item;
        });
        // 收藏文章
        $collectArticles = Article::with(['category'=>function($query){
            $query->where('type', 'category');
        }, 'creator'])->whereHas('collector', function ($query) {
            $query->where('creatoruuid', Auth::user()->uuid);
        })->get();
        $collectArticles->each(function ($item, $key) {
            $item['isMine'] = false;
            return $item;
        });
        // 连接
        $articles = $articles->push($collectArticles)->flatten();
        $success = true;

        return response([
            'msgid' => $success ? 201 : 200,
            'msg' => $success == 0 ? '没有匹配记录！' : '获取文章数据成功！',
            'errs' => [],
            'data' => $articles,
        ]);
    }

    public function datagridArticlesOfCategory(Request $request)
    {
        // 验证
        // $res = $this->datagridMyarticles_validate($request);
        // if ($res) {
        //     return $res;
        // }
        // 101
        $category = Category::find($request->categoryid);

        // >=200
        // 我的文章
        $articles = $category->article()->with('creator')->get();
        $success = true;

        return response([
            'msgid' => $success ? 201 : 200,
            'msg' => $success == 0 ? '没有匹配记录！' : '获取文章数据成功！',
            'errs' => [],
            'data' => $articles,
        ]);
    }

    public function datagridArticlesNotInclude(Request $request)
    {
        // 验证
        // $res = $this->datagridMyarticles_validate($request);
        // if ($res) {
        //     return $res;
        // }
        // 101.
        $uids = Auth::user()->users()->pluck('uuid');

        // >=200
        // 我的文章
        $articles = Article::with(['category'=>function($query){
            $query->where('type', 'category');
        }, 'creator'])
        ->where('isdeleted', 'n')
        ->whereIn('creatoruuid', $uids)
        ->orderByDesc('modifytime')->get();
        $articles->each(function ($item, $key) {
            $item['isMine'] = true;
            return $item;
        });
        // 收藏文章
        $collectArticles = Article::whereHas('collector', function ($query) {
            $query->where('creatoruuid', Auth::user()->uuid);
        })->get();
        $collectArticles->each(function ($item, $key) {
            $item['isMine'] = false;
            return $item;
        });
        // 连接
        $articles = $articles->push($collectArticles)->flatten();
        // 文集内包含的文章（需要排除）
        $includeArticlesIds = Category::find($request->albumid)->article()->pluck('articleid')->toArray();
        $articles = $articles->whereNotIn('id', $includeArticlesIds)->values()->all();

        $success = true;
        return response([
            'msgid' => $success ? 201 : 200,
            'msg' => $success == 0 ? '没有匹配记录！' : '获取文章数据成功！',
            'errs' => [],
            'data' => $articles,
        ]);
    }

    public function articleSubmit(Request $request)
    {
        // 验证
        // $res = $this->datagridMyarticles_validate($request);
        // if ($res) {
        //     return $res;
        // }
        // >=200
        // $content = $request->content;
        // $lines = explode("\n", $content);
        // $title = $lines[0];
        // if(strlen($title)>60){
        //     $title = substr($title, 0, 60);
        // }
        // foreach($lines as $line) {
        //     $matches = [];
        //     $ptn_title = '/^#\s([^$]+)$/';
        //     if(preg_match($ptn_title, $line, $matches)){
        //         $title = $matches[1];
        //         break;
        //     }
        // }
        if($request->articleid == null){
            $article = new Article();
            $article->creatoruuid = Auth::user()->uuid;
        }else{
            $article = Article::find($request->articleid);
        }
        $article->content = $request->content;
        $article->title = $request->title;
        $article->filesize = strlen($request->content);
        $article->modifieruuid = Auth::user()->uuid;
        $success = $article->save();

        // $categoryname = $request->category;
        // $categoryid = Category::whereName($categoryname)->value("id");
        // if($categoryid != null){
        //     Article::find($article->id)->category()->attach($categoryid, ['createtime' => time(), 'rank' => 0]);
        // }
        // else{
        //     $category = new Category();
        //     $category->name = ucfirst(strtolower($categoryname));
        //     $category->adminuuid = 26979;
        //     $category->isofficial = 'y';
        //     $category->type = "category";
        //     $category->rank = "1";
        //     $category->remark = $categoryname;
        //     $category->creatoruuid = Auth::user()->uuid;
        //     $category->modifieruuid = Auth::user()->uuid;
        //     $successCategory = $category->save();
        //     $success = $success & $successCategory;
        //     Article::find($article->id)->category()->attach($category->id, ['createtime' => time(), 'rank' => 0]);
        // }
        return response([
            'path' => "path",
            'msgid' => $success ? 201 : 200,
            'msg' => $success ? '文章提交成功！': "文章提交失败！",
            'errs' => [],
            'data' => $success ? [
                'article' => [
                    'id' => $article->id,
                    'title' => $article->title,
                    'content' => $article->content,
                    'filesize' => $article->filesize,
                    'creatoruuid' => $article->creatoruuid,
                    'createtime' => $article->createtime,
                    'modifieruuid' => $article->modifieruuid,
                    'modifytime' => $article->modifytime,
                ],
            ] : [],
        ]);
    }


    public function articlesDelete(Request $request)
    {
        // 验证
        // $res = $this->datagridMyarticles_validate($request);
        // if ($res) {
        //     return $res;
        // }
        // 101.
        $uids = Auth::user()->users()->pluck('uuid');
        // >=200
        $articleids = $request->articleids;
        try{
            foreach($articleids as $articleid){
                $articleid = substr($articleid, 1);
                $article = Article::find($articleid);
                if($article->creatoruuid == Auth::user()->uuid){
                    $article->isdeleted = 'y';
                    $article->save();
                    $article->category()->detach();
                }else{
                    Auth::user()->favoriteArticle()->detach($articleid);
                }
            }
            $success = true;
        } catch (Exception $e) {
            $success = false;
        }
        return response([
            'msgid' => $success ? 201 : 200,
            'msg' => $success ? '文章删除成功！': "文章删除失败！",
            'errs' => [],
            'data' => [],
        ]);
    }

    public function articleProperties(Request $request){
        try{
            $article = Article::find($request->articleid);
            $isLike = $article->like()->where('creatoruuid', Auth::user()->uuid)->count();
            $isClick = $article->click()->where('creatoruuid', Auth::user()->uuid)->count();
            $isFavorite = $article->collector()->where('creatoruuid', Auth::user()->uuid)->count();
            $success = true;
        }catch(Exception $e){
            $success = false;
        }
        return response([
            'msgid' => $success ? 201 : 200,
            'msg' => $success ? '文章统计量查询成功': "文章统计量查询失败！",
            'errs' => [],
            'data' => [
                'isLike' => $isLike,
                'isFavorite' => $isFavorite,
                'isClick' => $isClick
            ]
        ]);
    }

    public function articleClick(Request $request){
        $article = Article::find($request->articleid);
        $article->click()->firstOrCreate(['creatoruuid' => Auth::user()->uuid]);
        return $article->click;
    }

    public function articleLike(Request $request){
        $article = Article::find($request->articleid);
        $isLike = $article->like()->where('creatoruuid', Auth::user()->uuid)->get()->count();
        if($isLike == 1){
            $article->like()->where('creatoruuid', Auth::user()->uuid)->delete();
        }else{
            $article->like()->create(['creatoruuid' => Auth::user()->uuid]);
        }
        return response(['data' =>
            $article->like()->where('creatoruuid', Auth::user()->uuid)->get()->count()
        ]);
    }

    public function articleFavorite(Request $request){
        try{
            $article = Article::find($request->articleid);
            if($article->creatoruuid == Auth::user()->uuid){
                return response([
                    'msgid' => 101,
                    'msg' => '不能收藏自己的文章',
                    'errs' => [],
                    'data' => 0
                ]);
            }else{
                $isFavorite = $article->collector()->where('creatoruuid', Auth::user()->uuid)->get()->count();
                if($isFavorite == 1){
                    Auth::user()->favoriteArticle()->detach($request->articleid);
                }else{
                    Auth::user()->favoriteArticle()->attach($request->articleid, ["createtime" => time()]);
                }
                $success = true;
            }
        }catch(Exception $e){
            $success = false;
        }
        return response([
            'msgid' => $success ? 201 : 200,
            'msg' => $success ? '文章收藏/取消收藏成功': "文章收藏/取消收藏失败！",
            'errs' => [],
            'data' => $article->collector()->where('creatoruuid', Auth::user()->uuid)->get()->count()
        ]);
    }

    public function articleComment(Request $request){
        $article = Article::find($request->articleid);
    }
}
