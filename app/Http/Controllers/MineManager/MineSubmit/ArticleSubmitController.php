<?php

namespace App\Http\Controllers\MineManager\MineSubmit;

use App\Http\Controllers\MineManager\ModuleMineManagerController;
use Illuminate\Http\Request;
use App\Models\Article;
use App\Models\Artclick;
use App\Models\Artlike;
use App\Models\Category;
use App\Models\Catarticle;
use App\Models\User;
use Exception;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use SebastianBergmann\Type\TypeName;

class ArticleSubmitController extends ModuleMineManagerController
{
    /** 构造函数
     */
    public function __construct()
    {
        parent::__construct(201, '提交文章');
    }
    /**
     * “我”可能以1种角色提交：
     * 1. 用户。
     *  可以提交文章为自己的文章。
     *
     * @param title 文章标题
     *  title.available[1-3]
     * @param content 文章内容
     *  content.available[1-2]
     * @return Mix 结果。
     *  200. 获取文章信息成功。
     */
    public function action(Request $req)
    {
        // <200
        // 验证 title 和 content
        if ($res = $this->action_validate($req)) {
            return $res;
        }

        // >=200
        $articleids = $req->articleids;
        $categoryids = $req->categoryids;
        $success = Article::where('id', $articleids)
        ->update([
            'status' => 2,
            'modifytime' => time(),
            'modifieruuid' => Auth::user()->uuid
        ]);

        $catarticle = new Catarticle();
        $catarticle->categoryid = $categoryids;
        $catarticle->articleid = $articleids;
        $catarticle->createtime = time();
        $catarticle->rank = 0;
        $catarticle->save();

        // foreach($articleids as $articleid) {
        //     foreach($categoryids as $categoryid) {
        //         $catarticle = new Catarticle();
        //         $catarticle->categoryid = $categoryid;
        //         $catarticle->articleid = $articleid;
        //         $catarticle->createtime = time();
        //         $catarticle->rank = 0;
        //         $catarticle->save();
        //     }
        // }
        

        if ($success) {
            return $this->respond_process(
                200,
                '文章提交成功！',
                'success',
                [
                    'article' => [
                        'id' => $articles->id,
                        'title' => $articles->title,
                        'content' => $articles->content,
                        'creatoruuid' => $articles->creatoruuid,
                        'createtime' => $articles->createtime,
                        'modifieruuid' => $articles->modifieruuid,
                        'modifytime' => $articles->modifytime,
                    ],
                ],
                []
            );
        } else {
            return $this->respond_process(
                201,
                '文章提交失败！',
                'warning',
                [],
                []
            );
        }
    }

    public function GetCategories(){
        $categories = Category::where('type', 1)->get();
        return $this->respond_process(
            200,
            "获取类别成功",
            'success',
            $categories,
            []
        );
    }

    private function action_validate(Request $req)
    {
        // title.available
        // if ($res = $this->validate_title_available($req)) {
        //     return $res;
        // }
        // content.available
        // if ($res = $this->validate_content_available($req)) {
        //     return $res;
        // }
        // 通过验证
        return false;
    }
}
