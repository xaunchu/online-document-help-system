<?php

namespace App\Http\Controllers\MineManager\MineAlbums;

use App\Http\Controllers\MineManager\ModuleMineManagerController;
use Illuminate\Http\Request;
use App\Models\Article;
use App\Models\Artclick;
use App\Models\Artlike;
use App\Models\Category;
use App\Models\User;
use Exception;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use SebastianBergmann\Type\TypeName;

class AlbumPreviewController extends ModuleMineManagerController
{
    /** 构造函数
     */
    public function __construct()
    {
        parent::__construct(201, '文集的预览');
    }
    /**
     * “我”可能以1种角色进行预览：
     * 1. 用户
     *  可以预览文集。
     *
     * @param albumid 文集编号
     * albumid.available[1-5]
     *
     * @return Mix 结果。
     *  200. 获取文集内容成功，且非空。
     */
    public function action(Request $req)
    {
        // <200
        if ($res = $this->action_validate($req)) {
            return $res;
        }

        // >=200
        try{
            $albumid = $req->albumid;
            $album = Category::find($albumid);
            $creator = User::whereUuid($album->creatoruuid)->first()['realname'];
            // 获取点击数
            $clickNum = $album->clicks->count();
            // 获取点赞数
            $likeNum = $album->likes->count();
            // 获取引用数
            $collectNum = $album->favorites->count();
            // 获取评论数
            $commentNum = $album->comments->count();
            // 获取文章
            $articleids = $album->articles()->withPivot('rank')->orderBy('rank')->pluck('articleid');
            $articles = [];
            foreach($articleids as $articleid){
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
                $favoriteNum = $article->favorites()->count();
                // 获取引用数
                $citeNum = $article->categories->where("type", "album")->count();
                // 获取评论数
                $commentNum = $article->comments->count();
                // 获取图片路径
                $createtime = Carbon::createFromTimestamp($article->createtime);
                $media_path = implode(DIRECTORY_SEPARATOR, [
                    'storage',
                    'media',
                    $createtime->year,
                    $createtime->month,
                    $article->id,
                    '',
                ]);
                $content = str_replace('{MEDIALABEL}', $media_path, $article->content);
                array_push($articles, [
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
                ]);
            }
            $success = true;
        }
        catch(Exception $e){
            $success = false;
            echo($e);
        }

        if ($success) {
            return $this->respond_process(
                200,
                '文集内容获取文章成功！',
                'success',
                [
                    'id' => $albumid,
                    'name'=> $album->name,
                    'remark'=> $album->remark,
                    'isofficial'=> $album->isofficial,
                    'isenable'=> $album->isenable,
                    'creator' => $creator,
                    'createtime' => $album->createtime,
                    'modifytime' => $album->modifytime,
                    'clickNum' => $clickNum,
                    'likeNum' => $likeNum,
                    'collectNum' => $collectNum,
                    'commentNum' => $commentNum,
                    'articles' => $articles,
                ],
                ['albumid']
            );
        } else {
            return $this->respond_process(
                201,
                '文集内容获取失败！',
                'warning',
                [],
                ['albumid']
            );
        }
    }

    private function action_validate(Request $req)
    {
        // albumid.available
        if ($res = $this->validate_albumid_available($req)) {
            return $res;
        }
        // 通过验证
        return false;
    }
}
