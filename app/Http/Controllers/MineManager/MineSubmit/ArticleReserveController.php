<?php

namespace App\Http\Controllers\MineManager\MineSubmit;

use App\Http\Controllers\MineManager\ModuleMineManagerController;
use Illuminate\Http\Request;
use App\Models\Article;
use App\Models\Catarticle;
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

class ArticleReserveController extends ModuleMineManagerController
{
    /** 构造函数
     */
    public function __construct()
    {
        parent::__construct(201, '保存文章');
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
        $article = new Article();
        $article->creatoruuid = Auth::user()->uuid;
        $article->createtime = time();
        $article->content = $req->content;
        $article->title = $req->title;
        $article->modifieruuid = Auth::user()->uuid;
        $article->modifytime = time();
        $article->status = 'editing';
        $success = $article->save();

        $catarticle = new Catarticle();
        $catarticle->categoryid = $req->parentId;
        $catarticle->articleid = $article->id;
        $catarticle->createtime = time();
        $catarticle->rank = 0;
        $catarticle->save();

        if ($success) {
            return $this->respond_process(
                200,
                '文章保存成功！',
                'success',
                [
                    'article' => [
                        'id' => $article->id,
                        'title' => $article->title,
                        'content' => $article->content,
                        'creatoruuid' => $article->creatoruuid,
                        'createtime' => $article->createtime,
                        'modifieruuid' => $article->modifieruuid,
                        'modifytime' => $article->modifytime,
                    ],
                ],
                []
            );
        } else {
            return $this->respond_process(
                201,
                '文章保存失败！',
                'warning',
                [],
                []
            );
        }
    }

    private function action_validate(Request $req)
    {
        // title.available
        if ($res = $this->validate_title_available($req)) {
            return $res;
        }
        // content.available
        if ($res = $this->validate_content_available($req)) {
            return $res;
        }
        // 通过验证
        return false;
    }
}
