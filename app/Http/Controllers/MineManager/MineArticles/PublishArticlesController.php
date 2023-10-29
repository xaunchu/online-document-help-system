<?php

namespace App\Http\Controllers\MineManager\MineArticles;

use App\Http\Controllers\MineManager\ModuleMineManagerController;
use Illuminate\Http\Request;
use App\Models\Article;
use Illuminate\Support\Facades\Auth;

class PublishArticlesController extends ModuleMineManagerController
{
    /** 构造函数
     */
    public function __construct()
    {
        parent::__construct(201, '文章的删除/取消收藏');
    }
    public function action(Request $req)
    {
        // <200
        $gres = $this->action_validate($req);
        if (!$gres->issuccess()) return $gres();


        // >=200
        $success = Article::whereIn('id', $req->articleids)
            ->update([
                'status' => 'applied',
                'modifieruuid' => Auth::user()->uuid,
                'modifytime' => time(),
            ]);


        if ($success) {
            return $this->respond_success(200, '提交成功！')();
        } else {
            return $this->respond_error(201, '提交失败！')();
        }
    }

    private function action_validate(Request $req)
    {
        if (!Article::whereIn('id', $req->articleids)
            ->get()
            ->every(function ($article) {
                return $article->creatoruuid == Auth::user()->uuid && ($article->status == 'editing' || $article->status == 'reediting');
            })) {
            return $this->respond_error(101, '并非所有文章的作者都是您，且状态为可提交！');
        }
        // 通过验证
        return $this->respond_success(0, '通过验证！');
    }
}
