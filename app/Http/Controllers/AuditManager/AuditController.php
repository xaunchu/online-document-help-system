<?php

namespace App\Http\Controllers\AuditManager;

use App\Models\User;
use App\Models\Article;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AuditController extends ModuleAuditManagerController
{
    public function __construct() {
        parent::__construct(102, '审核文章操作');
    }
   
    public function action(Request $req) {
         // < 200
        if($res = this.action_validate($req)){
            return $res;
        }
        // >= 200
        $articles = Article::select([
            'id',
            'title',
            'createtime',
        ])
        ->orderBy('createtime', 'desc')
        ->get();
        return $this->respond_process(
            200,
            '获取文章状态成功！',
            'success',
            $articles,
        );
    }
    private function action_validate(Request $req) {

    }
}
