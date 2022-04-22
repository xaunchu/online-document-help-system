<?php

namespace App\Http\Controllers;

use App\Models\Groupuser;
use App\Models\Article;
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
            $articleid = $request->articleid; 
            $article = Article::find($articleid);
            $author = User::whereUuid($article->creatoruuid)->first()['realname'];
            $title = $article->title;
            $contentOrigin = $article->content;
            $createtime = $article->createtime;
            $modifytime = $article->modifytime;
            $category = $article->category->where("type", "category")->first()['name'];
            // 获取图片路径
            $time = $article->createtime;
            $time_list = explode("-",$time);
            $year = $time_list[0];
            $month = $time_list[1];
            // $media_path = env('APP_URL').DIRECTORY_SEPARATOR."storage".DIRECTORY_SEPARATOR."media".DIRECTORY_SEPARATOR.$year.DIRECTORY_SEPARATOR.$month.DIRECTORY_SEPARATOR.$articleid.DIRECTORY_SEPARATOR;
            $media_path = url("storage".DIRECTORY_SEPARATOR."media".DIRECTORY_SEPARATOR.$year.DIRECTORY_SEPARATOR.$month.DIRECTORY_SEPARATOR.$articleid).DIRECTORY_SEPARATOR;
            $media_path = str_replace('\\', '/', $media_path);
            $content = str_replace('{MEDIALABEL}', $media_path, $contentOrigin);
            $success = true;
        } catch (Exception $e) {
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
            ]: []
        ]);
    }

    public function articles(Request $request)
    {
        // criteria：排序规则
        // common 一般排序，根据createtime降序排序
        // comprehensive 综合排序，需进一步指定规则
        // like 根据点赞数排序
        // click 根据点击数排序
        // comment 根据评论数排序
        // cite 根据引用数排序
        $criteria = $request->criteria;
        $articles = Article::with(['category'=>function($query){
            return $query->where('type', 'category');
        }, 'creator', ])->where('isdeleted', 'n');
        // switch($criteria){
        //     case "comprehensive":
        //         break;
        //     case "like":
        //         $articles = Article::with(['category'=>function($query){
        //             return $query->where('type', 'category');
        //         }, 'creator', 'like']);
                
        //         break;
        //     case "click":
        //         $articles = Article::with(['category'=>function($query){
        //             return $query->where('type', 'category');
        //         }, 'creator', 'click']);
        //         break;
        //     case "comment":
        //         $articles = Article::with(['category'=>function($query){
        //             return $query->where('type', 'category');
        //         }, 'creator', 'comment']);
        //         break;
        //     case "cite":
        //         $articles = Article::with(['category'=>function($query){
        //             return $query->where('type', 'category');
        //         }, 'creator']);
        //         break;
        //     case "common":
        //         $articles = Article::with(['category'=>function($query){
        //             return $query->where('type', 'category');
        //         }, 'creator']);
        //         break;
        // }
        $articles = $articles->orderByDesc('id')->get();
        
        return response([
            'msgid' => $articles->count() == 0 ? 201 : 200,
            'msg' => $articles->count() == 0 ? '没有匹配记录！' : '获取文章成功！',
            'errs' => [],
            'data' => $articles,
        ]);
    }

    public function datagridArticles(Request $request)
    {
        // 先不验证
        // $res = $this->datagridArticles_validate($request);
        // if ($res) {
        //     return $res;
        // }
        // 101.
        if (!$request->has('keywords')) {
            return response([
                'msgid' => 101,
                'msg' => '未传入关键字参数！',
                'errs' => [],
                'data' => [],
            ]);
        }
        // >=200
        $categoryid = $request->categoryid;
        $categoryids = findsubCategories($categoryid);

        // $keywords = strlen($request->keywords) > 32 ? substr($request->keywords, 0, 32) : $request->keywords;
        // $keywords = explode(" ", $keywords);
        $records = DB::table('categories', 'cat')
            ->leftJoin('catarticles as ca', 'ca.categoryid', '=', 'cat.id')
            ->leftJoin('articles as art', 'art.id', '=', 'ca.id')
            ->leftJoin('users as u', 'u.uuid', '=', 'art.creatoruuid')
            ->where('art.deleted', '=', 'n')
            ->whereIn('cat.id', $categoryids)
            ->whereNotNull('art.title');
        // 将空格分隔的关键字逐个以“与”的方式加入条件
        // foreach ($keywords as $keyword) {
        //     $keyword = trim($keyword);
        //     if ($keyword) {
        //         $records = $records->where(function ($query) use ($keyword) {
        //             $query->where('cat.name', 'LIKE', '%' . $keyword . '%')
        //                 ->orWhere('u.name', 'LIKE', '%' . $keyword . '%')
        //                 ->orWhere('art.title', 'LIKE', '%' . $keyword . '%')
        //                 ->orWhere('u.realname', 'LIKE', '%' . $keyword . '%');
        //         });
        //     }
        // }
        $records = $records
            ->select([
                'u.realname as creator',
                'art.title',
                'cat.name as category',
                'art.filesize',
                'art.modifytime',
            ])
            ->orderBy('art.title','desc')
            ->get();
        return response([
            'msgid' => $records->count() == 0 ? 201 : 200,
            // 'msg' => $records->count(),
            'msg' => $categoryids->count(),
            // 'msg' => $records->count() == 0 ? '没有匹配记录！' : '获取文章数据成功！',
            'errs' => [],
            'data' => $records,
        ]);
    }

    public function datagridMyarticles(Request $request)
    {
        // 先不验证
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

    public function articleSubmit(Request $request)
    {
        // 先不验证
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
        }else{
            $article = Article::find($request->articleid);
            $article->creatoruuid = Auth::user()->uuid;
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
        // 先不验证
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
                $article = Article::find($articleid);
                $article->isdeleted = 'y';
                $article->save();
                $article->category()->detach();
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
}