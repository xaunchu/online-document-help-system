<?php

namespace App\Http\Controllers\CommonManager;

use App\Http\Controllers\CommonManager\ModuleCommonManagerController;
use Illuminate\Http\Request;
use App\Models\Article;
use App\Models\Artclick;
use App\Models\Artlike;
use App\Models\Category;
use App\Models\User;
use Exception;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use SebastianBergmann\Type\TypeName;

class ArticleController extends ModuleCommonManagerController
{
    /** 构造函数
     */
    public function __construct()
    {
        parent::__construct(201, '文档系统的文章排序列表');
    }
    /**
     * “我”可能以1种角色看到系统下的文章：
     * 1. 用户。
     *  可以看到公开的所有文章。
     *
     * @param String $articleid 文章编号。
     *  articleid.available[1-6]
     *
     * @return Mix 结果。
     *  200. 获取文章成功，且非空。
     */
    public function action(Request $req)
    {
        // <200
        if ($res = $this->action_validate($req)) {
            return $res;
        }

        // >=200
        try{
            // 获取文章
            $articleid = $req->articleid;
            $article = Article::find($articleid);
            $author = User::whereUuid($article->creatoruuid)->first()['realname'];
            $title = $article->title;
            $contentOrigin = $article->content;
            $createtime = $article->createtime;
            $modifytime = $article->modifytime;
            // 获取类别 todo: 多类别
            if($article->categories->where("type", "category")->count()==0){
                $category = null;
            }else{
                $category = $article->categories->where("type", "category")->first()['name'];
            }
            // 获取点击数
            $clickNum = $article->clicks->count();
            // 获取点赞数
            $likeNum = $article->likes->count();
            // 获取收藏数
            $favoriteNum = $article->favorites->count();
            // 获取引用数
            $citeNum = $article->categories->where("type", "album")->count();
            // 获取评论数
            $commentNum = $article->comments->count();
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
            $success = false;
            echo($e);
        }

        if ($success) {
            return $this->respond_process(
                200,
                '获取文章数据成功！',
                'success',
                [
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
                ],
                ['articleid']
            );
        } else {
            return $this->respond_process(
                201,
                '文章获取失败！',
                'warning',
                [],
                ['articleid']
            );
        }
    }

    public function properties(Request $req){
        // <200
        if ($res = $this->action_validate($req)) {
            return $res;
        }

        // >=200
        try{
            $article = Article::find($req->articleid);
            $isLike = $article->likes()->where('creatoruuid', Auth::user()->uuid)->count();
            $isClick = $article->clicks()->where('creatoruuid', Auth::user()->uuid)->count();
            $isFavorite = $article->favorites()->where('creatoruuid', Auth::user()->uuid)->count();
            $commentCount = $article->comments()->where('createuuid', Auth::user()->uuid)->count();
            $isMine = $article->creatoruuid == Auth::user()->uuid ? 1 : 0;
            $author = User::whereUuid($article->creatoruuid)->first()['realname'];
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
                'isClick' => $isClick,
                'isMine' => $isMine,
                'commentCount' => $commentCount,
                'author' => $author
            ]
        ]);
    }

    public function click(Request $req){
        // <200
        if ($res = $this->action_validate($req)) {
            return $res;
        }

        // >=200
        $article = Article::find($req->articleid);
        $article->clicks()->firstOrCreate(['creatoruuid' => Auth::user()->uuid]);
        return $article->clicks;
    }

    public function like(Request $req){
        // <200
        if ($res = $this->action_validate($req)) {
            return $res;
        }

        // >=200
        $article = Article::find($req->articleid);
        $isLike = $article->likes()->where('creatoruuid', Auth::user()->uuid)->get()->count();
        if($isLike == 1){
            $article->likes()->where('creatoruuid', Auth::user()->uuid)->delete();
        }else{
            $article->likes()->create(['creatoruuid' => Auth::user()->uuid, 'createtime' => time()]);
        }
        return response(['data' =>
            $article->likes()->where('creatoruuid', Auth::user()->uuid)->get()->count()
        ]);
    }

    public function favorite(Request $req){
        // <200
        if ($res = $this->action_validate($req)) {
            return $res;
        }

        // >=200
        try{
            $article = Article::find($req->articleid);
            if($article->creatoruuid == Auth::user()->uuid){
                return response([
                    'msgid' => 101,
                    'msg' => '不能收藏自己的文章',
                    'errs' => [],
                    'data' => 0
                ]);
            }else{
                $isFavorite = $article->favorites()->where('creatoruuid', Auth::user()->uuid)->get()->count();
                if($isFavorite == 1){
                    Auth::user()->favoriteArticles()->detach($req->articleid);
                }else{
                    Auth::user()->favoriteArticles()->attach($req->articleid, ["createtime" => time()]);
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
            'data' => $article->favorites()->where('creatoruuid', Auth::user()->uuid)->get()->count()
        ]);
    }

    private function action_validate(Request $req)
    {
        // articleid.available
        if ($res = $this->validate_articleid_available($req)) {
            return $res;
        }
        // 通过验证
        return false;
    }

    // 自己的
    // public function myarticles(Request $req)
    // {
    //     // <200
    //     if ($res = $this->action_validate($req)) {
    //         return $res;
    //     }

    //     // >=200
    //     $uids = Auth::user()->users()->pluck('uuid');
    //     $articles = Article::with(['categories'=>function($query){
    //         $query->where('type', 'category');
    //     }, 'creators'])
    //     ->where('isdeleted', 'n')
    //     ->whereIn('creatoruuid', $uids)
    //     ->orderByDesc('modifytime')->get();

    //     return response([
    //         'msgid' => $articles->count() == 0 ? 201 : 200,
    //         'msg' => $articles->count() == 0 ? '没有匹配记录！' : '获取文章数据成功！',
    //         'errs' => [],
    //         'data' => $articles,
    //     ]);
    // }

    // 收藏的
    // public function favoritearticles(Request $req)
    // {
    //     // <200
    //     if ($res = $this->action_validate($req)) {
    //         return $res;
    //     }

    //     // >=200
    //     // $articles = Article::with(['favorites'=>function($query){
    //     //     $query->where('creatoruuid', Auth::user()->uuid);
    //     // }, 'creators'])
    //     // ->where('isdeleted', 'n')
    //     // ->has('creators')
    //     // ->orderByDesc('createtime')
    //     // ->get();
    //     $articles = Article::whereHas('favorites', function ($query) {
    //         $query->where('creatoruuid', Auth::user()->uuid);
    //     })->get();

    //     // 返回数组，以便DataCollection.parse()方法调用
    //     // $articles = array_values($articles->where('favorites', '!=', '[]')->all());
    //     $success = true;

    //     return response([
    //         'msgid' => $success ? 201 : 200,
    //         'msg' => $success == 0 ? '没有匹配记录！' : '获取文章数据成功！',
    //         'errs' => [],
    //         'data' => $articles,
    //     ]);
    // }
}
