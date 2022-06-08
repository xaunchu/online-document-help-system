<?php

namespace App\Http\Controllers\MineManager\MineArticles;

use App\Http\Controllers\MineManager\ModuleMineManagerController;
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
use Barryvdh\Debugbar\Facades\Debugbar;

class ArticlesDeleteController extends ModuleMineManagerController
{
    /** 构造函数
     */
    public function __construct()
    {
        parent::__construct(201, '文章的删除/取消收藏');
    }
    /**
     * “我”可能以2种角色分别执行delete操作：
     * 1. 作者。
     *  可以删除自己的文章，让它从系统中消失。
     * 2. 收藏者。
     *  可以取消收藏我收藏（favorite）的文章。
     *
     * @param articleids 文章编号集合
     *  articleids.available[1-3]
     */
    public function action(Request $req)
    {
        // <200
        if ($res = $this->action_validate($req)) {
            return $res;
        }

        // >=200
        $articleids = $req->articleids;
        try{
            foreach($articleids as $articleid){
                $articleid = $articleid;
                $article = Article::find($articleid);
                Debugbar::info($article);
                // 自己的文章：删除
                if($article->creatoruuid == Auth::user()->uuid){
                    Debugbar::info("1");
                    $article->isdeleted = 'y';
                    Debugbar::info("2");
                    $article->save();
                    Debugbar::info("3");
                    $article->category()->detach();
                    Debugbar::info("4");
                }
                // 收藏的文章：取消收藏
                else{
                    Auth::user()->favoriteArticle()->detach($articleid);
                }
            }
            $success = true;
        } catch (Exception $e) {
            echo($e);
            $success = false;
        }

        if ($success) {
            return $this->respond_process(
                200,
                '删除/取消收藏文章成功！',
                'success',
                [],
                ['articleids']
            );
        } else {
            return $this->respond_process(
                201,
                '删除/取消收藏文章失败！',
                'warning',
                [],
                ['articleids']
            );
        }
    }

    private function action_validate(Request $req)
    {
        // articleids.available
        if ($res = $this->validate_articleids_available($req)) {
            return $res;
        }
        // 通过验证
        return false;
    }
}
