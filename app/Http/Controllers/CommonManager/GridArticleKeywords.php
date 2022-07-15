<?php

namespace App\Http\Controllers\CommonManager;

use App\Http\Controllers\CommonManager\ModuleCommonManagerController;
use Illuminate\Http\Request;
use App\Models\Article;
use App\Models\Artclick;
use App\Models\Artlike;
use App\Models\Keyword;
use App\Models\Category;
use App\Models\User;
use Exception;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use SebastianBergmann\Type\TypeName;

class GridArticleKeywords extends ModuleCommonManagerController
{
    /** 构造函数
     */
    public function __construct()
    {
        parent::__construct(201, '文章关键字');
    }
    /**
     * “我”可能以1种角色看到文章下的关键字：
     * 1. 用户。
     *  可以看到所有文章关键字。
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
            $keywords = Article::find($req->articleid)->keywords()->where('isenable', 'y')->get();
            $success = true;
        } catch (Exception $e) {
            $success = false;
            echo($e);
        }

        if ($success) {
            return $this->respond_process(
                200,
                '获取文章关键字成功！',
                'success',
                $keywords,
                ['articleid']
            );
        } else {
            return $this->respond_process(
                201,
                '获取文章关键字失败！',
                'warning',
                [],
                ['articleid']
            );
        }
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

    /**
     * “我”可能以1种角色新建关键字：
     * 1. 用户。
     *  可以新建关键字。
     *
     * @param String $articleid 文章编号。
     *  articleid.available[1-5]
     * @param String $content 关键字内容。
     *  content.available[1-5]
     *
     * @return Mix 结果。
     *  200. 返回保存的该条关键字。
     */
    public function create(Request $req)
    {
        // <200
        if ($res = $this->create_validate($req)) {
            return $res;
        }

        // >=200
        $keyword = new keyword();
        $keyword->articleid = $req->articleid;
        $keyword->fid = $req->keywordid != null? $req->keywordid : null;
        $keyword->content = $req->content;
        $keyword->createuuid = Auth::user()->uuid;
        $keyword->createtime = time();
        $success = $keyword->save();

        if ($success) {
            return $this->respond_process(
                200,
                '关键字保存成功！',
                'success',
                [
                    'keyword' => [
                        'id' => $keyword->id,
                        'fid' => $keyword->fid,
                        'articleid' => $keyword->articleid,
                        'content' => $keyword->content,
                        'creatoruuid' => $keyword->createuuid,
                        'createtime' => $keyword->createtime,
                    ],
                ],
                ['content']
            );
        } else {
            return $this->respond_process(
                201,
                '关键字保存失败！',
                'warning',
                [],
                ['content']
            );
        }
    }

    private function create_validate(Request $req)
    {
        // articleid.available
        if ($res = $this->validate_articleid_available($req)) {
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
     * “我”可能以1种角色删除关键字：
     * 1. 用户。
     *  可以删除自己创建关键字。
     *
     * @param String $keywordid 关键字编号。
     *  keywordid.available[1-5]
     *  keywordid.controllable[31]
     *
     * @return Mix 结果。
     *  200. 返回保存的该条关键字。
     */
    public function delete(Request $req)
    {
        // <200
        if ($res = $this->delete_validate($req)) {
            return $res;
        }

        // >=200
        try{
            $keyword = Keyword::find($req->keywordid);
            $keyword->delete();
            $success = true;
        } catch (Exception $e) {
            $success = false;
        }

        if ($success) {
            return $this->respond_process(
                200,
                '关键字删除成功！',
                'success',
                [],
                ['keywordid']
            );
        } else {
            return $this->respond_process(
                201,
                '关键字删除失败！',
                'warning',
                [],
                ['keywordid']
            );
        }
    }

    private function delete_validate(Request $req)
    {
        // keywordid.available
        if ($res = $this->validate_keywordid_available($req)) {
            return $res;
        }
        // keywordid.controllable
        if ($res = $this->validate_keywordid_controllable($req)) {
            return $res;
        }
        // 通过验证
        return false;
    }
}
