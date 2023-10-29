<?php

namespace App\Http\Controllers\MineManager\MineArticles;

use App\Http\Controllers\MineManager\ModuleMineManagerController;
use Illuminate\Http\Request;
use App\Models\Article;
use Illuminate\Support\Facades\Auth;

class UnpublishArticlesController extends ModuleMineManagerController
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
                'status' => 'reediting',
                'modifieruuid' => Auth::user()->uuid,
                'modifytime' => time(),
            ]);


        if ($success) {
            return $this->respond_success(200, '撤销成功！')();
        } else {
            return $this->respond_error(201, '撤销失败！')();
        }
    }

    private function action_validate(Request $req)
    {
        if (!Article::whereIn('id', $req->articleids)
            ->get()
            ->every(function ($article) {
                return $article->creatoruuid == Auth::user()->uuid
                    && ($article->status == 'applied'
                        || $article->status == 'rejected'
                        || $article->status == 'confirmed'
                    );
            })) {
            return $this->respond_error(101, '并非所有文章的作者都是您，且状态为可撤销！');
        }
        // 通过验证
        return $this->respond_success(0, '通过验证！');
    }
}
