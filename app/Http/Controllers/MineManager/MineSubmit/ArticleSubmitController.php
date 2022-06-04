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
     * @param articleid 文章编号，可为空
     *  不为空时为修改
     *  articleid.available[1-6]
     *  articleid.controllable[31]
     * @param name 文章标题
     *  name.available[1-3]
     * @param content 文章内容
     *  content.available[1-2]
     * @return Mix 结果。
     *  200. 获取文章信息成功。
     */
    public function action(Request $req)
    {
        // <200
        // 验证 name 和 content
        if ($res = $this->action_validate($req)) {
            return $res;
        }
        // 若有传入 articleid 参数，则验证
        if($req->articleid != null){
            // articleid.available
            if ($res = $this->validate_articleid_available($req)) {
                return $res;
            }
            // articleid.controllable
            if ($res = $this->validate_articleid_controllable($req)) {
                return $res;
            }
        }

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
        // 未传入articleid，则新建
        if($req->articleid == null){
            $article = new Article();
            $article->creatoruuid = Auth::user()->uuid;
        }
        // 有传入articleid，则修改
        else{
            $article = Article::find($req->articleid);
        }
        $article->content = $req->content;
        $article->title = $req->name;
        $article->filesize = strlen($req->content);
        $article->modifieruuid = Auth::user()->uuid;
        $success = $article->save();

        if ($success) {
            return $this->respond_process(
                200,
                '文章提交成功！',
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
                '文章提交失败！',
                'warning',
                [],
                []
            );
        }
    }

    private function action_validate(Request $req)
    {
        // name.available
        if ($res = $this->validate_name_available($req)) {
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
