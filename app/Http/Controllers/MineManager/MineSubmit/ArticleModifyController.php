<?php

namespace App\Http\Controllers\MineManager\MineSubmit;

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

class ArticleModifyController extends ModuleMineManagerController
{
    /** 构造函数
     */
    public function __construct()
    {
        parent::__construct(201, '修改文章');
    }
    /**
     * “我”可能以1种角色提交：
     * 1. 用户。
     *  可以提交文章为自己的文章。
     * @param articleid 文章编号，可为空
     *  不为空时为修改
     *  articleid.available[1-6]
     *  articleid.controllable[31]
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
        if ($res = $this->action_validate($req)) {
            return $res;
        }

        // >=200
        $article = Article::find($req->articleid);
        $article->content = $req->content;
        $article->title = $req->title;
        $article->filesize = strlen($req->content);
        $article->modifieruuid = Auth::user()->uuid;
        $success = $article->save();

        if ($success) {
            return $this->respond_process(
                200,
                '文章保存成功',
                'success',
                [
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
                ],
                []
            );
        } else {
            return $this->respond_process(
                201,
                '文章保存失败',
                'warning',
                [],
                []
            );
        }
    }

    private function action_validate(Request $req)
    {
        // articleid.available
        if ($res = $this->validate_articleid_available($req)) {
            return $res;
        }
        // articleid.controllable
        if ($res = $this->validate_articleid_controllable($req)) {
            return $res;
        }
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

    /**
     * “我”可能以1种角色获取文章内容：
     * 1. 用户。
     *  可以获取自己的文章。
     * @param articleid 文章编号，可为空
     *  不为空时为修改
     *  articleid.available[1-6]
     *  articleid.controllable[31]
     *
     * @return Mix 结果。
     *  200. 获取文章信息成功。
     */
    public function original(Request $req)
    {
        // <200
        if ($res = $this->original_validate($req)) {
            return $res;
        }

        // >=200
        $article = Article::find($req->articleid);
        $success = true;
        if ($success) {
            return $this->respond_process(
                200,
                '文章内容获取成功！',
                'success',
                [
                    'articleid' => $article->id,
                    'title' => $article->title,
                    'createtime' => $article->createtime,
                    'content' => $article->content,
                    'preview' => $article->htmlContent(),
                ],
                []
            );
        } else {
            return $this->respond_process(
                201,
                '文章内容获取失败！',
                'warning',
                [],
                []
            );
        }
    }

    private function original_validate(Request $req)
    {
        // articleid.available
        if ($res = $this->validate_articleid_available($req)) {
            return $res;
        }
        // articleid.controllable
        if ($res = $this->validate_articleid_controllable($req)) {
            return $res;
        }
        // 通过验证
        return false;
    }
}
